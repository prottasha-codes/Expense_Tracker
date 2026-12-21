package org.hishab.local;

import android.media.*;
import android.os.ParcelFileDescriptor;
import android.content.Intent;
import android.speech.RecognizerIntent;
import java.io.*;
import java.util.concurrent.*;

// One foreground recording. Queue a maximum of 12 seconds across recognizer restarts.
final class VoiceBuffer {
 private final ArrayBlockingQueue<byte[]> queue=new ArrayBlockingQueue<>(600);
 private volatile boolean running=true;
 private final AudioRecord recorder;
 private ParcelFileDescriptor read;
 private volatile OutputStream output;
 private volatile boolean ended;
 VoiceBuffer(){
  int size=AudioRecord.getMinBufferSize(16000,16,2);
  recorder=new AudioRecord(MediaRecorder.AudioSource.VOICE_RECOGNITION,16000,
   AudioFormat.CHANNEL_IN_MONO,AudioFormat.ENCODING_PCM_16BIT,Math.max(size*2,16000));
  try{recorder.startRecording();}catch(RuntimeException e){recorder.release();throw e;}
  new Thread(this::record,"VoiceInput").start();
 }
 private void record(){
  int quiet=0;
  java.util.ArrayDeque<byte[]> lead=new java.util.ArrayDeque<>();
  try{
   while(running){
    byte[] frame=new byte[640];
    int n=recorder.read(frame,0,frame.length);
    if(n<=0)break;
    int peak=0;
    for(int i=0;i+1<n;i+=2)peak=Math.max(peak,Math.abs((frame[i]&255)|(frame[i+1]<<8)));
    // Keep short pauses intact. Limit long stretches of silence sent to recognition.
    quiet=peak<90?quiet+1:0;
    if(quiet>55){lead.addLast(frame);if(lead.size()>15)lead.removeFirst();if(quiet%12!=0)continue;lead.removeLast();}
    else while(!lead.isEmpty())offer(lead.removeFirst());
    offer(frame);
   }
  }finally{recorder.release();ended=true;}
 }
 private void offer(byte[] frame){if(!queue.offer(frame)){queue.poll();queue.offer(frame);}}
 synchronized void attach(Intent intent)throws IOException{
  detach();
  ParcelFileDescriptor[] pair=ParcelFileDescriptor.createPipe();
  read=pair[0];
  OutputStream stream=new ParcelFileDescriptor.AutoCloseOutputStream(pair[1]);
  output=stream;
  intent.putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE,read);
  intent.putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_SAMPLING_RATE,16000);
  intent.putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_CHANNEL_COUNT,1);
  intent.putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_ENCODING,AudioFormat.ENCODING_PCM_16BIT);
  intent.putExtra(RecognizerIntent.EXTRA_SEGMENTED_SESSION,RecognizerIntent.EXTRA_AUDIO_SOURCE);
 }
 synchronized void feed(){
  OutputStream stream=output;
  if(stream==null)return;
  new Thread(()->{
   try{
    while(output==stream){
     byte[] frame=queue.peek();
     if(frame!=null){stream.write(frame);queue.remove(frame);}
     else if(ended)break;
     else Thread.sleep(10);
    }
   }catch(IOException|InterruptedException ignored){}
   finally{try{stream.close();}catch(IOException ignored){}}
  },"VoiceStream").start();
 }
 synchronized void detach(){
  OutputStream old=output;output=null;
  try{if(read!=null)read.close();}catch(IOException ignored){}
  try{if(old!=null)old.close();}catch(IOException ignored){}
  read=null;
 }
 void stop(){running=false;}
 void close(){stop();detach();queue.clear();}
}
