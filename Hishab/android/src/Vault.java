package org.hishab.local;
import android.webkit.JavascriptInterface;
import java.io.*;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;
import android.util.AtomicFile;

// The previous complete revision remains readable until the next commit.
final public class Vault {
 private final File dir;
 public Vault(File folder){dir=folder;}
 private AtomicFile slot(String name){return new AtomicFile(new File(dir,name));}
 private String read(String name)throws Exception{
  return new String(slot(name).readFully(),StandardCharsets.UTF_8);
 }
 private void write(String name,String json)throws Exception{
  AtomicFile file=slot(name);
  FileOutputStream out=file.startWrite();
  try{
   out.write(json.getBytes(StandardCharsets.UTF_8));
   out.getFD().sync();
   file.finishWrite(out);
  }catch(Exception ex){file.failWrite(out);throw ex;}
  if(!json.equals(read(name)))throw new IOException();
 }
 private void verify(String raw)throws Exception{
  JSONObject d=new JSONObject(raw);
  if(d.getLong("revision")<1)throw new IOException();
  for(String key:new String[]{"meta","transactions","categories"}){
   org.json.JSONArray list=d.getJSONArray(key);
   java.util.HashSet<String> ids=new java.util.HashSet<>();
   for(int n=0;n<list.length();n++){
    String id=list.getJSONObject(n).getString(key.equals("meta")?"key":"id");
    if(id.isEmpty()||!ids.add(id))throw new IOException();
   }
  }
 }

 @JavascriptInterface public long backupTime(int n){
  synchronized(Vault.class){
   if(n<0||n>2)return 0;
   return slot("snapshot"+n).getBaseFile().lastModified();
  }
 }
 @JavascriptInterface public String backupAt(int n){
  synchronized(Vault.class){
   if(n<0||n>2)return "";
   try{String data=read("snapshot"+n);verify(data);return data;}catch(Exception e){return "";}
  }
 }
 private void snapshot(String raw){
  long now=System.currentTimeMillis();
  int newest=0,oldest=0;
  for(int i=1;i<3;i++){
   if(backupTime(i)>backupTime(newest))newest=i;
   if(backupTime(i)<backupTime(oldest))oldest=i;
  }
  int target=now-backupTime(newest)>=86400000L?oldest:newest;
  try{write("snapshot"+target,raw);}catch(Exception ignored){}
 }
 @JavascriptInterface public String previous(){
  synchronized(Vault.class){
   try{String data=read("ledger.previous");verify(data);return data;}
   catch(Exception bad){return "";}
  }
 }
 @JavascriptInterface public String load(){
  synchronized(Vault.class){
   try{
    if(!slot("ledger.json").getBaseFile().exists()&&!slot("ledger.previous").getBaseFile().exists()){
     for(int i=0;i<3;i++)if(backupTime(i)>0)return "ERROR";
     return "";
    }
    String data=read("ledger.json");
    verify(data);
    // Older installs may predate rotating snapshots. Never replace an existing copy on open.
    if(backupTime(0)==0&&backupTime(1)==0&&backupTime(2)==0)snapshot(data);
    return data;
   }catch(Exception e){return "ERROR";}
  }
 }
 @JavascriptInterface public boolean save(String next){
  synchronized(Vault.class){
   try{
    String old=load();
    long version=old.isEmpty()?0:new JSONObject(old).getLong("revision");
    verify(next);JSONObject doc=new JSONObject(next);
    if(doc.getLong("revision")!=version+1||!doc.has("meta")||!doc.has("transactions")||!doc.has("categories"))return false;
    if(version>0)write("ledger.previous",old);
    write("ledger.json",next);
    snapshot(next);
    return true;
   }catch(Exception e){return false;}
  }
 }
}
