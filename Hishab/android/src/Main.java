package org.hishab.local;
import android.app.*;
import android.os.*;
import android.net.Uri;
import android.provider.Settings;
import android.content.*;
import android.webkit.*;
import android.widget.*;
import android.view.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import org.json.*;

public class Main extends Activity {
 private WebView web;
 private SharedPreferences prefs;
 private ValueCallback<Uri[]> files;
 private String export;
 private final String origin="https://appassets.androidplatform.net/";
 private final BroadcastReceiver changed=new BroadcastReceiver(){
  public void onReceive(Context c,Intent i){check();}
 };
 void check(){web.evaluateJavascript("window.dispatchEvent(new Event('salaryalert'))",null);}
 protected void onResume(){super.onResume();if(web!=null)check();}
 protected void onCreate(Bundle b){
  super.onCreate(b);
  prefs=getSharedPreferences("salary",0);
  web=new WebView(this);
  setContentView(web);
  if(Build.VERSION.SDK_INT>=35)web.setOnApplyWindowInsetsListener((v,insets)->{
   android.graphics.Insets i=insets.getInsets(WindowInsets.Type.systemBars());
   v.setPadding(i.left,i.top,i.right,i.bottom);return insets;
  });
  WebSettings s=web.getSettings();
  s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);
  s.setAllowFileAccess(false);s.setAllowContentAccess(false);
  web.setWebChromeClient(new WebChromeClient(){
   public boolean onShowFileChooser(WebView view,ValueCallback<Uri[]> cb,FileChooserParams params){
    if(files!=null)files.onReceiveValue(null);
    files=cb;
    startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
     .setType("application/octet-stream".equals(params.getAcceptTypes().length>0?params.getAcceptTypes()[0]:"")?"*/*":params.getAcceptTypes().length>0&&params.getAcceptTypes()[0].startsWith("image")?"image/*":"*/*"),7);
    return true;
   }
  });
  web.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){
    return !r.getUrl().toString().startsWith(origin);
   }
   public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest req){
    Uri u=req.getUrl();
    String path=u.getPath();
    if(u.toString().startsWith(origin)&&path!=null&&path.matches("/([a-z]+/)?[A-Za-z0-9_.-]+")&&!path.contains("..")){
     if(path.equals("/"))path="/index.html";
     try{
      String mime=path.endsWith(".js")?"application/javascript":path.endsWith(".html")?"text/html":path.endsWith(".css")?"text/css":path.endsWith(".svg")?"image/svg+xml":path.endsWith(".png")?"image/png":"application/octet-stream";
      return new WebResourceResponse(mime,mime.startsWith("text")||mime.endsWith("javascript")?"UTF-8":null,getAssets().open(path.substring(1)));
     }catch(IOException ignored){}
    }
    if(origin.equals(u.toString().split("\\?",2)[0]))try{return new WebResourceResponse("text/html","UTF-8",getAssets().open("index.html"));}catch(IOException ignored){}
    return new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(new byte[0]));
   }
  });
  web.addJavascriptInterface(new Phone(),"HishabPhone");
  IntentFilter filter=new IntentFilter(getPackageName()+".SALARY");
  if(Build.VERSION.SDK_INT>=33)registerReceiver(changed,filter,Context.RECEIVER_NOT_EXPORTED);
  else registerReceiver(changed,filter);
  web.loadUrl(origin+"index.html");
 }
 public class Phone {
  @JavascriptInterface public String next(){
   try{return new JSONArray(prefs.getString("queue","[]")).getJSONObject(0).toString();}catch(Exception e){return "";}
  }
  @JavascriptInterface public void dismiss(String id){
   synchronized(SalaryListener.class){
    try{
     JSONArray q=new JSONArray(prefs.getString("queue","[]"));
     if(q.getJSONObject(0).getString("id").equals(id)){
      q.remove(0);prefs.edit().putString("queue",q.toString()).apply();
     }
    }catch(JSONException ignored){}
   }
  }
  @JavascriptInterface public void settings(){runOnUiThread(()->configure());}
  @JavascriptInterface public void save(String name,String data){
   runOnUiThread(()->{
    if(export!=null)return;
    export=data;
    startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
     .setType(name.endsWith(".json")?"application/json":"application/octet-stream").putExtra(Intent.EXTRA_TITLE,name),8);
   });
  }
 }
 private void configure(){
  LinearLayout layout=new LinearLayout(this);layout.setOrientation(LinearLayout.VERTICAL);layout.setPadding(40,20,40,10);
  TextView info=new TextView(this);
  info.setText("Optional. Android grants broad notification access. Hishab checks only your default SMS app and the exact sender below. It keeps proposed amounts, dates and wallets locally, never the SMS body. Hidden notifications may be missed. No automatic saving. Turn off access in Android settings at any time.");
  layout.addView(info);
  EditText from=new EditText(this);from.setHint("Exact SMS notification sender");from.setText(prefs.getString("sender",""));layout.addView(from);
  Spinner wallet=new Spinner(this);String[] wallets={"Bank","bKash","Nagad"};
  wallet.setAdapter(new ArrayAdapter<String>(this,android.R.layout.simple_spinner_dropdown_item,wallets));
  for(int i=0;i<wallets.length;i++)if(wallets[i].equals(prefs.getString("wallet","Bank")))wallet.setSelection(i);
  layout.addView(wallet);
  new AlertDialog.Builder(this).setTitle("Salary notifications").setView(layout).setNegativeButton("Cancel",null)
   .setNeutralButton("Stop detection",(d,w)->{prefs.edit().remove("sender").apply();startActivity(new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS));})
   .setPositiveButton("Set up",(d,w)->{
    String title=from.getText().toString().trim();
    if(title.isEmpty()){Toast.makeText(this,"Sender required",Toast.LENGTH_LONG).show();return;}
    prefs.edit().putString("sender",title).putString("wallet",wallet.getSelectedItem().toString()).apply();
    startActivity(new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS));
   }).show();
 }
 protected void onActivityResult(int code,int result,Intent data){
  Uri u=result==RESULT_OK&&data!=null?data.getData():null;
  if(code==7&&files!=null){files.onReceiveValue(u==null?null:new Uri[]{u});files=null;}
  if(code==8){
   String body=export;export=null;
   if(u!=null&&body!=null)new Thread(()->{
    try(OutputStream out=getContentResolver().openOutputStream(u)){out.write(body.getBytes(StandardCharsets.UTF_8));}
    catch(Exception e){runOnUiThread(()->Toast.makeText(this,"Export failed. Please retry.",Toast.LENGTH_LONG).show());}
   }).start();
  }
 }
 protected void onDestroy(){unregisterReceiver(changed);web.destroy();super.onDestroy();}
}
