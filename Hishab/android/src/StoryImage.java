package org.hishab.local;
import android.content.*;
import android.database.*;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.*;
import java.util.UUID;

// Only an app chosen in the Android share sheet receives temporary read access.
public final class StoryImage extends ContentProvider {
 private static final String TYPE="image/png";
 private static final long TTL=10*60*1000L;
 private static File folder(Context c){return new File(c.getCacheDir(),"story-images");}
 static void clean(Context c){
  File[] all=folder(c).listFiles();
  if(all!=null)for(File f:all)if(System.currentTimeMillis()-f.lastModified()>TTL)f.delete();
 }
 static Intent create(Context c,String encoded)throws IOException{
  if(encoded.length()>4000000)throw new IOException();
  byte[] bytes=android.util.Base64.decode(encoded,android.util.Base64.DEFAULT);
  android.graphics.BitmapFactory.Options bounds=new android.graphics.BitmapFactory.Options();
  bounds.inJustDecodeBounds=true;
  android.graphics.BitmapFactory.decodeByteArray(bytes,0,bytes.length,bounds);
  if(bounds.outWidth!=1080||bounds.outHeight!=1080||!TYPE.equals(bounds.outMimeType))throw new IOException();
  File dir=folder(c);dir.mkdirs();clean(c);
  File file=new File(dir,UUID.randomUUID()+".png");
  try(FileOutputStream out=new FileOutputStream(file)){out.write(bytes);}
  new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(()->file.delete(),TTL);
  Uri uri=new Uri.Builder().scheme("content").authority(c.getPackageName()+".story").appendPath(file.getName()).build();
  Intent send=new Intent(Intent.ACTION_SEND).setType(TYPE).putExtra(Intent.EXTRA_STREAM,uri);
  send.setClipData(ClipData.newRawUri("Hishab",uri));
  return Intent.createChooser(send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION),null);
 }
 private File resolve(Uri uri){
  String n=uri.getLastPathSegment();
  if(n==null||!n.matches("[0-9a-f-]{36}[.]png"))return null;
  File file=new File(folder(getContext()),n);
  return file.isFile()&&System.currentTimeMillis()-file.lastModified()<TTL?file:null;
 }
 public boolean onCreate(){return true;}
 public String getType(Uri uri){return TYPE;}
 public ParcelFileDescriptor openFile(Uri uri,String mode)throws FileNotFoundException{
  File f=resolve(uri);
  if(!"r".equals(mode)||f==null)throw new FileNotFoundException();
  return ParcelFileDescriptor.open(f,ParcelFileDescriptor.MODE_READ_ONLY);
 }
 public Cursor query(Uri u,String[] cols,String sel,String[] args,String sort){
  File f=resolve(u);if(f==null)return null;
  MatrixCursor cursor=new MatrixCursor(new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE});
  cursor.addRow(new Object[]{"Hishab.png",f.length()});return cursor;
 }
 public int delete(Uri uri,String a,String[] b){return 0;}
 public int update(Uri uri,ContentValues v,String a,String[] b){return 0;}
 public Uri insert(Uri uri,ContentValues v){return null;}
}
