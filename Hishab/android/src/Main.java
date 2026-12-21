package org.hishab.local;
import android.app.*;
import android.os.*;
import android.content.*;
import android.content.pm.*;
import android.provider.*;
import android.view.*;
import android.widget.*;
import java.util.*;
import org.json.*;


import android.os.*;
import android.net.Uri;
import android.content.*;
import android.webkit.*;
import android.widget.*;
import android.view.*;
import java.io.*;
import java.nio.charset.StandardCharsets;

public class Main extends Activity {
 private WebView web;
 private int pendingHour=-1,pendingMinute=0;
 private void setReminder(int hour){
  DailyReminder.prefs(this).edit().putInt("hour",hour).putInt("minute",pendingMinute).apply();
  DailyReminder.schedule(this);
  if(web!=null)web.evaluateJavascript("window.dispatchEvent(new Event('reminderchange'))",null);
 }
 private volatile String shortcut="";
 private boolean authPending;
 private boolean activeWindow;
 private final Runnable idleLock=()->{
  if(activeWindow&&hasLock()&&!authPending&&!this.needsUnlock){
   closeMic("paused");needsUnlock=true;reveal();
  }
 };
 private void arm(){
  timer.removeCallbacks(idleLock);
  if(hasLock()&&activeWindow&&!needsUnlock)timer.postDelayed(idleLock,getSharedPreferences("privacy",0).getInt("mins",2)*60000L);
 }
 public void onUserInteraction(){super.onUserInteraction();arm();}
 protected void onStart(){super.onStart();activeWindow=true;arm();}

 private volatile boolean needsUnlock=true;
 private boolean hasLock(){return getSharedPreferences("privacy",0).getBoolean("lock",false);}
 private void shield(boolean on){
  if(Build.VERSION.SDK_INT>=33)setRecentsScreenshotEnabled(false);
  if(on)getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
  else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE);
 }
 private void authenticate(int code){
  if(authPending)return;
  if(Build.VERSION.SDK_INT>=30){
   int methods=android.hardware.biometrics.BiometricManager.Authenticators.BIOMETRIC_STRONG|android.hardware.biometrics.BiometricManager.Authenticators.DEVICE_CREDENTIAL;
   if(getSystemService(android.hardware.biometrics.BiometricManager.class).canAuthenticate(methods)==0){
    authPending=true;
    new android.hardware.biometrics.BiometricPrompt.Builder(this).setTitle("Hishab").setAllowedAuthenticators(methods).build()
     .authenticate(new CancellationSignal(),getMainExecutor(),new android.hardware.biometrics.BiometricPrompt.AuthenticationCallback(){
      public void onAuthenticationSucceeded(android.hardware.biometrics.BiometricPrompt.AuthenticationResult r){lockResult(code,RESULT_OK);}
      public void onAuthenticationError(int err,CharSequence msg){lockResult(code,RESULT_CANCELED);}
     });
    return;
   }
  }
  KeyguardManager keyguard=getSystemService(KeyguardManager.class);
  Intent intent=keyguard.createConfirmDeviceCredentialIntent("Hishab","Confirm your screen lock");
  if(intent==null){
   Toast.makeText(this,(DailyReminder.prefs(Main.this).getBoolean("bn",true)?"আগে ফোনের স্ক্রিন লক চালু করুন":"Set a device screen lock first"),Toast.LENGTH_LONG).show();
   if(code==81)finish();
   return;
  }
  authPending=true;startActivityForResult(intent,code);
 }
 private void reveal(){
  if(hasLock()&&needsUnlock){
   web.setVisibility(View.INVISIBLE);authenticate(81);
  }else{
   web.setVisibility(View.VISIBLE);
   if(!shortcut.isEmpty())web.evaluateJavascript("window.dispatchEvent(new Event('quickentry'))",null);
  }
 }


 private ValueCallback<Uri[]> files;
 private String export;
 private final String origin="https://appassets.androidplatform.net/";
 private void installShortcuts70(){
  try{
   android.content.pm.ShortcutManager manager=getSystemService(android.content.pm.ShortcutManager.class);
   if(manager==null||manager.isRateLimitingActive())return;
   boolean bn=DailyReminder.prefs(this).getBoolean("bn",true);
   String[] actions={"add","income","voice","garden"};
   String[] labels=bn?new String[]{"খরচ","আয়","মুখে বলুন","বাগান"}:new String[]{"Expense","Income","Speak","Garden"};
   java.util.List<android.content.pm.ShortcutInfo> list=new java.util.ArrayList<>();
   for(int i=0;i<Math.min(actions.length,manager.getMaxShortcutCountPerActivity());i++){
    Intent target=new Intent(this,Main.class).setAction(getPackageName()+".quick."+actions[i]);
    list.add(new android.content.pm.ShortcutInfo.Builder(this,actions[i]).setShortLabel(labels[i]).setIntent(target).setRank(i).build());
   }
   manager.setDynamicShortcuts(list);
  }catch(RuntimeException ignored){}
 }
 protected void onCreate(Bundle b){
  super.onCreate(b);new Thread(this::installShortcuts70,"HishabShortcuts").start();new Thread(()->StoryImage.clean(getApplicationContext()),"HishabPreviewCleanup").start();

  if(b==null && (getIntent().getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY)==0)receiveText(getIntent());
  web=new WebView(this);
  // Avoid synchronous Chromium GL draws on software-rendered virtual devices.
  if(Build.MODEL.contains("sdk_gphone")||Build.HARDWARE.contains("ranchu")||Build.HARDWARE.contains("goldfish"))
   web.setLayerType(View.LAYER_TYPE_SOFTWARE,null);
  shield(hasLock());if(hasLock())web.setVisibility(View.INVISIBLE);
  web.setOnTouchListener((v,event)->{
   if(event.getActionMasked()==MotionEvent.ACTION_UP)lastTap=SystemClock.elapsedRealtime();
   return false;
  });
  android.widget.FrameLayout container=new android.widget.FrameLayout(this);container.addView(web);setContentView(container);
  if(Build.VERSION.SDK_INT>=35)container.setOnApplyWindowInsetsListener((v,insets)->{
   android.graphics.Insets i=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.ime());
   v.setPadding(i.left,i.top,i.right,i.bottom);return insets;
  });
  WebSettings s=web.getSettings();
  s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
  s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);
  s.setAllowFileAccess(false);s.setAllowContentAccess(false);
  web.setWebChromeClient(new WebChromeClient(){
   public void onPermissionRequest(PermissionRequest r){cameraRequest(r);}
   public void onPermissionRequestCanceled(PermissionRequest r){if(camera==r)camera=null;}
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
    // The Firebase SDK is bundled. Only its HTTPS API calls can leave the app.
    if(!req.isForMainFrame() && "https".equals(u.getScheme()) && (u.getPort()==-1||u.getPort()==443)){
     String host=u.getHost();
     if("firestore.googleapis.com".equals(host)||"identitytoolkit.googleapis.com".equals(host)||"securetoken.googleapis.com".equals(host))return null;
    }
    String path=u.getPath();
    if(u.toString().startsWith(origin)&&path!=null&&path.matches("/([a-z]+/)?[A-Za-z0-9_.-]+")&&!path.contains("..")){
     if(path.equals("/"))path="/index.html";
     try{
      String mime=path.endsWith(".js")?"application/javascript":path.endsWith(".html")?"text/html":path.endsWith(".css")?"text/css":path.endsWith(".svg")?"image/svg+xml":path.endsWith(".png")?"image/png":"application/octet-stream";
      return new WebResourceResponse(mime,mime.startsWith("text")||mime.endsWith("javascript")?"UTF-8":null,getAssets().open(path.substring(1)));
     }catch(IOException ignored){}
    }
    if(origin.equals(u.toString().split("\\?",2)[0]))try{return new WebResourceResponse("text/html","UTF-8",getAssets().open("index.html"));}catch(IOException ignored){}
    return new WebResourceResponse("text/plain","UTF-8",403,"Blocked",null,new ByteArrayInputStream(new byte[0]));
   }
  });
  web.addJavascriptInterface(new Vault(getFilesDir()),"HishabVault");
  web.addJavascriptInterface(new Phone(),"HishabPhone");
  web.loadUrl(origin+"index.html");
 }
 private final java.util.concurrent.ConcurrentLinkedQueue<String> incoming=new java.util.concurrent.ConcurrentLinkedQueue<>();
 private void receiveText(Intent intent){
  if(intent.getAction()!=null&&intent.getAction().startsWith(getPackageName()+".quick.")){
   shortcut=intent.getAction().substring((getPackageName()+".quick.").length());
   return;
  }
  if(!Intent.ACTION_SEND.equals(intent.getAction())||!"text/plain".equalsIgnoreCase(intent.getType()))return;
  try{
   CharSequence sms=intent.getCharSequenceExtra(Intent.EXTRA_TEXT);
   if(sms==null||sms.length()==0||sms.length()>2000||incoming.size()>=5){
    Toast.makeText(this,(DailyReminder.prefs(Main.this).getBoolean("bn",true)?"একবারে একটি লেনদেনের বার্তা পাঠান":"Share one payment message at a time"),Toast.LENGTH_LONG).show();return;
   }
   incoming.add(sms.toString());
   if(web!=null)web.evaluateJavascript("window.dispatchEvent(new Event('hishabshare'))",null);
  }catch(RuntimeException ignored){Toast.makeText(this,(DailyReminder.prefs(Main.this).getBoolean("bn",true)?"পাঠানো লেখা পড়া যায়নি":"Cannot read shared text"),Toast.LENGTH_SHORT).show();}
  finally{setIntent(new Intent(this,Main.class));}
 }
 protected void onNewIntent(Intent intent){super.onNewIntent(intent);receiveText(intent);}
 private volatile long lastTap=-1;
 private SharedPreferences p;
 private android.speech.SpeechRecognizer recognizer;
 private int session,attempt,tries;
 private String speechLang;
 private boolean finishingVoice,segments;
 private VoiceBuffer buffer;
 private String lastSegment="";
 private boolean segmentReceived;
 private final StringBuilder allSegments=new StringBuilder();
 private void completePhrase(Bundle b,boolean segment){
  ArrayList<String> words=b==null?null:b.getStringArrayList(android.speech.SpeechRecognizer.RESULTS_RECOGNITION);
  String text=words==null||words.isEmpty()?"":words.get(0).trim();
  if(!segment&&segmentReceived&&(text.equals(lastSegment)||text.equals(allSegments.toString())))text="";
  if(segment&&!text.isEmpty()){segmentReceived=true;lastSegment=text;if(allSegments.length()>0)allSegments.append(" ");allSegments.append(text);}
  if(!text.isEmpty()&&words.size()>1){
   JSONArray choices=new JSONArray();
   for(int x=0;x<Math.min(words.size(),3);x++)choices.put(words.get(x));
   emitVoice(session,"choices",choices.toString());
  }
  emitVoice(session,"final",text);
 }
 private final Handler timer=new Handler(Looper.getMainLooper());
 private void releaseMic(){
  attempt++;
  if(buffer!=null)buffer.detach();
  if(recognizer!=null){recognizer.destroy();recognizer=null;}
 }
 private void closeMic(String state){
  int id=session;session=0;releaseMic();allSegments.setLength(0);lastSegment="";
  if(buffer!=null){buffer.close();buffer=null;}
  if(id!=0)emitVoice(id,state,"");
 }
 private void emitVoice(int id,String kind,String value){
  web.evaluateJavascript("window.onDictation && window.onDictation("+id+",'"+kind+"',"+JSONObject.quote(value)+")",null);
 }
 protected void onResume(){super.onResume();reveal();}
 protected void onStop(){activeWindow=false;timer.removeCallbacks(idleLock);if(hasLock()){needsUnlock=true;web.setVisibility(View.INVISIBLE);}closeMic("paused");super.onStop();}
 private void listen(){
  if(session==0)return;
  if(finishingVoice){closeMic("done");return;}
  final int turn=++attempt;
  try{
   if(segments&&buffer==null){try{buffer=new VoiceBuffer();}catch(RuntimeException failed){segments=false;}}
   lastSegment="";segmentReceived=false;allSegments.setLength(0);
   recognizer=android.speech.SpeechRecognizer.createSpeechRecognizer(this);
   recognizer.setRecognitionListener(new android.speech.RecognitionListener(){
    public void onReadyForSpeech(Bundle b){if(turn==attempt)emitVoice(session,"ready","");}
    public void onBeginningOfSpeech(){}
    public void onEndOfSpeech(){}
    public void onRmsChanged(float n){}
    public void onBufferReceived(byte[] data){}
    public void onEvent(int event,Bundle b){}
    private String best(Bundle b){
     ArrayList<String> list=b==null?null:b.getStringArrayList(android.speech.SpeechRecognizer.RESULTS_RECOGNITION);
     return list==null||list.isEmpty()?"":list.get(0);
    }
    public void onPartialResults(Bundle b){
     if(turn==attempt&&!best(b).isEmpty())emitVoice(session,"partial",best(b));
    }
    private void next(int delay){
     releaseMic();
     if(finishingVoice){closeMic("done");return;}
     emitVoice(session,"gap","");
     int expected=attempt;
     timer.postDelayed(()->{if(attempt==expected)listen();},delay);
    }
    public void onSegmentResults(Bundle b){
     if(turn!=attempt)return;
     tries=0;completePhrase(b,true);
    }
    public void onEndOfSegmentedSession(){
     if(turn!=attempt)return;
     emitVoice(session,"final","");next(40);
    }
    public void onResults(Bundle b){
     if(turn!=attempt)return;
     tries=0;completePhrase(b,false);next(40);
    }
    public void onError(int code){
     if(turn!=attempt)return;
     if(finishingVoice){closeMic("done");return;}
     if(code==6||code==7){emitVoice(session,"final","");next(80);}
     else if(segments&&(code==5||code==4||code==3)){segments=false;if(buffer!=null){buffer.close();buffer=null;}emitVoice(session,"final","");next(150);}
     else if((code==1||code==2||code==4||code==8||code==11)&&++tries<4){emitVoice(session,"final","");next(900*tries);}
     else closeMic("error");
    }
   });
   Intent i=new Intent(android.speech.RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
   i.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE,speechLang);
   i.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE_MODEL,"free_form");
   i.putExtra(android.speech.RecognizerIntent.EXTRA_PARTIAL_RESULTS,true);
   i.putExtra(android.speech.RecognizerIntent.EXTRA_MAX_RESULTS,3);
   i.putExtra(android.speech.RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS,13000L);
   i.putExtra(android.speech.RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS,13000L);
   if(buffer!=null)buffer.attach(i);
   recognizer.startListening(i);
   if(buffer!=null)buffer.feed();
  }catch(IOException|RuntimeException e){closeMic("error");}
 }

 private PermissionRequest camera;
 private boolean tapped(){long t=lastTap;lastTap=-1;return t>=0&&SystemClock.elapsedRealtime()-t<2500;}
 private void cameraRequest(PermissionRequest r){
  String[] resources=r.getResources();
  if(camera!=null||!"https".equals(r.getOrigin().getScheme())||!"appassets.androidplatform.net".equals(r.getOrigin().getAuthority())||resources.length!=1||!PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(resources[0])||!tapped()){r.deny();return;}
  if(checkSelfPermission(android.Manifest.permission.CAMERA)==PackageManager.PERMISSION_GRANTED)r.grant(resources);
  else{camera=r;requestPermissions(new String[]{android.Manifest.permission.CAMERA},32);}
 }
 public void onRequestPermissionsResult(int code,String[] names,int[] result){
  super.onRequestPermissionsResult(code,names,result);
  if(code==74){
   setReminder(result.length==1&&result[0]==PackageManager.PERMISSION_GRANTED?pendingHour:-1);
   pendingHour=-1;return;
  }
  if(code==71){
   if(result.length==1&&result[0]==PackageManager.PERMISSION_GRANTED)listen();else closeMic("error");
   return;
  }
  if(code==32&&camera!=null){
   PermissionRequest r=camera;camera=null;
   if(result.length==1&&result[0]==PackageManager.PERMISSION_GRANTED)r.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});else r.deny();
  }
 }
 private void googleResult(String token){
  if(web==null||isDestroyed()||!(origin+"index.html").equals(web.getUrl()))return;
  web.evaluateJavascript("window.hishabGoogleResult?.("+JSONObject.quote(token==null?"":token)+")",null);
 }
 public class Phone {
  // Store display choices separately from the ledger and authentication.
  private boolean displayKey(String key){
   return key!=null && (key.equals("theme") || key.matches("mode:[A-Za-z0-9:_-]{1,160}"));
  }
  @JavascriptInterface public String displayChoice(String key){
   return displayKey(key)?getSharedPreferences("display76",MODE_PRIVATE).getString(key,""):"";
  }
  @JavascriptInterface public boolean setDisplayChoice(String key,String value){
   if(!displayKey(key)||value==null||!value.matches(key.equals("theme")?"auto|true|false":"simple|fun"))return false;
   return getSharedPreferences("display76",MODE_PRIVATE).edit().putString(key,value).commit();
  }
  @JavascriptInterface public boolean supportsGoogle(){return Build.VERSION.SDK_INT>=34;}
  @JavascriptInterface public boolean googleLogin(){
   if(!supportsGoogle()||!tapped())return false;
   runOnUiThread(()->{
    if(!activeWindow||(hasLock()&&needsUnlock)){googleResult(null);return;}
    try{GoogleLogin.choose(Main.this,Main.this::googleResult);}
    catch(RuntimeException ex){googleResult(null);}
   });
   return true;
  }
  @JavascriptInterface public boolean report71(String body){
   if(!tapped()||body==null||body.length()>500000||!activeWindow||(hasLock()&&needsUnlock))return false;
   runOnUiThread(()->{
    if(isFinishing()||isDestroyed()||!activeWindow||(hasLock()&&needsUnlock))return;
    WebView sheet=new WebView(Main.this);
    sheet.getSettings().setBlockNetworkLoads(true);
    sheet.getSettings().setAllowFileAccess(false);
    sheet.setWebViewClient(new android.webkit.WebViewClient(){
     boolean sent;
     @Override public void onPageFinished(WebView view,String url){
      if(sent)return;
      sent=true;
      if(!activeWindow||isFinishing()||isDestroyed()||(hasLock()&&needsUnlock)){view.destroy();return;}
      try{
       android.print.PrintManager pm=(android.print.PrintManager)getSystemService(PRINT_SERVICE);
       pm.print("Hishab",view.createPrintDocumentAdapter("Hishab"),new android.print.PrintAttributes.Builder().build());
      }catch(RuntimeException ex){view.destroy();Toast.makeText(Main.this,"Print unavailable",Toast.LENGTH_SHORT).show();}
     }
    });
    sheet.getSettings().setAllowContentAccess(false);
    sheet.getSettings().setJavaScriptEnabled(false);
    sheet.loadDataWithBaseURL(null,"<meta charset=utf-8><meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; style-src 'unsafe-inline'\">"+body,"text/html","UTF-8",null);
   });
   return true;
  }
  @JavascriptInterface public String pastePayment(){
   long tap=lastTap;lastTap=-1;
   if(tap<0||SystemClock.elapsedRealtime()-tap>1500)return "";
   try{
    ClipData clip=getSystemService(ClipboardManager.class).getPrimaryClip();
    if(clip==null||clip.getItemCount()!=1)return "";
    CharSequence text=clip.getItemAt(0).getText();
    return text!=null&&text.length()<=2000?text.toString():"";
   }catch(RuntimeException denied){return "";}
  }
  @JavascriptInterface public int idleMinutes(){return getSharedPreferences("privacy",0).getInt("mins",2);}
  @JavascriptInterface public void idleMinutesSet(int n){
   if(tapped()&&(n==1||n==2||n==5||n==10))runOnUiThread(()->{
    getSharedPreferences("privacy",0).edit().putInt("mins",n).apply();arm();
   });
  }
  @JavascriptInterface public boolean locked(){return hasLock();}
  @JavascriptInterface public void mail57(){
   if(!tapped()||(hasLock()&&needsUnlock))return;
   runOnUiThread(()->{
    try{startActivity(new Intent(Intent.ACTION_SENDTO,Uri.parse("mailto:prottashasaha0@gmail.com?subject=Hishab%206.3%20Standard")));}
    catch(android.content.ActivityNotFoundException missing){android.widget.Toast.makeText(Main.this,"Email: prottashasaha0@gmail.com",android.widget.Toast.LENGTH_LONG).show();}
   });
  }
  @JavascriptInterface public void support521(){
   if(!tapped()||(hasLock()&&needsUnlock))return;
   runOnUiThread(()->{
    try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse("https://github.com/prottasha-codes/Expense_Tracker/issues/new")));}
    catch(android.content.ActivityNotFoundException missing){android.widget.Toast.makeText(Main.this,"No browser · github.com/prottasha-codes/Expense_Tracker/issues",android.widget.Toast.LENGTH_LONG).show();}
   });
  }
  @JavascriptInterface public void pinWidget(){if(!tapped())return;
   runOnUiThread(()->{
    if(hasLock()&&needsUnlock)return;
    android.appwidget.AppWidgetManager widgets=android.appwidget.AppWidgetManager.getInstance(Main.this);
    try{
     if(widgets.isRequestPinAppWidgetSupported())
      widgets.requestPinAppWidget(new ComponentName(Main.this,QuickWidget.class),null,null);
    }catch(RuntimeException ignored){}
   });
  }
  @JavascriptInterface public String quick(){if(hasLock()&&needsUnlock)return "";String a=shortcut;shortcut="";return a;}
  @JavascriptInterface public void toggleLock(){if(tapped())runOnUiThread(()->authenticate(82));}
  @JavascriptInterface public int reminderHour(){
   return getSystemService(NotificationManager.class).areNotificationsEnabled()?DailyReminder.prefs(Main.this).getInt("hour",-1):-1;
  }
  @JavascriptInterface public void debtDue(String date){
   if(date!=null&&(date.isEmpty()||date.matches("[0-9]{4}-[0-9]{2}-[0-9]{2}")))DailyReminder.prefs(Main.this).edit().putString("due",date).apply();
  }
  @JavascriptInterface public void feedback65(){
   if(tapped()&&(!hasLock()||!needsUnlock))runOnUiThread(()->web.performHapticFeedback(android.view.HapticFeedbackConstants.VIRTUAL_KEY));
  }
  @JavascriptInterface public void share65(String msg){
   if(tapped()&&(!hasLock()||!needsUnlock)&&msg!=null&&msg.length()<500)runOnUiThread(()->{
    try{startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT,msg),"Hishab Wrapped"));}catch(Exception ignored){}
   });
  }
  @JavascriptInterface public int style67(){return DailyReminder.prefs(Main.this).getInt("widget67",0);}
  @JavascriptInterface public void layout67(int value){
   if(!tapped()||value<0||value>8||(hasLock()&&needsUnlock))return;
   DailyReminder.prefs(Main.this).edit().putInt("widget67",value).apply();
   android.appwidget.AppWidgetManager m=android.appwidget.AppWidgetManager.getInstance(Main.this);
   new QuickWidget().onUpdate(Main.this,m,m.getAppWidgetIds(new ComponentName(Main.this,QuickWidget.class)));
  }
  @JavascriptInterface public void widget64(String amount){
   if(amount==null||amount.length()>40)return;
   QuickWidget.set(Main.this,hasLock()?"":amount);
  }
  @JavascriptInterface public void dailyState(boolean hasExpense,boolean bn){
   DailyReminder.prefs(Main.this).edit().putBoolean("bn",bn).putString("entry",hasExpense?DailyReminder.date():"").apply();
   if(hasExpense)getSystemService(NotificationManager.class).cancel(41);
  }
  @JavascriptInterface public void reminder(int hour){reminderAt(hour,0);}
  @JavascriptInterface public boolean gardenOn(){return DailyReminder.prefs(Main.this).getBoolean("smart61",false);}
  @JavascriptInterface public void gardenEnable(boolean enabled){DailyReminder.prefs(Main.this).edit().putBoolean("smart61",enabled).apply();}
  @JavascriptInterface public void gardenHint(int k){if(k>=0&&k<=3)DailyReminder.prefs(Main.this).edit().putInt("hint",k).apply();}
  @JavascriptInterface public int reminderMinute(){return DailyReminder.prefs(Main.this).getInt("minute",0);}
  @JavascriptInterface public void reminderAt(int hour,int minute){
   if(minute<0||minute>59)return;
   if(!tapped()||hour< -1||hour>23)return;
   runOnUiThread(()->{
    pendingMinute=minute;
    if(hour>=0&&Build.VERSION.SDK_INT>=33&&checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED){
     pendingHour=hour;requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS},74);
    }else setReminder(hour);
   });
  }
  @JavascriptInterface public String takeShare(){return incoming.poll();}
  @JavascriptInterface public void startVoice(int id,String lang){
   runOnUiThread(()->{
    if(!tapped()||isFinishing()||session!=0||hasLock()&&needsUnlock){emitVoice(id,"error","");return;}
    session=id;segments=Build.VERSION.SDK_INT>=33;tries=0;finishingVoice=false;
    speechLang="bn-BD".equals(lang)?lang:"en-US";
    if(!android.speech.SpeechRecognizer.isRecognitionAvailable(Main.this)){closeMic("fallback");return;}
    if(checkSelfPermission(android.Manifest.permission.RECORD_AUDIO)!=PackageManager.PERMISSION_GRANTED)
     requestPermissions(new String[]{android.Manifest.permission.RECORD_AUDIO},71);
    else listen();
   });
  }
  @JavascriptInterface public void endVoice(int id,boolean flush){
   runOnUiThread(()->{
    if(session!=id)return;
    if(!flush||recognizer==null){closeMic("done");return;}
    finishingVoice=true;
    timer.postDelayed(()->{if(session==id)closeMic("done");},4500);
    if(buffer!=null)buffer.stop();else recognizer.stopListening();
   });
  }
  @JavascriptInterface public void speak(String language){
   runOnUiThread(()->{
    Intent voice=new Intent(android.speech.RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
    voice.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE_MODEL,android.speech.RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
    voice.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE,"bn-BD".equals(language)?"bn-BD":"en-US");
    voice.putExtra(android.speech.RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS,6500L);
    voice.putExtra(android.speech.RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS,6500L);
    try{startActivityForResult(voice,9);}catch(ActivityNotFoundException|SecurityException e){speechResult("");}
   });
  }
  @JavascriptInterface public void shareStory(String png){
   if(!tapped()||png==null||(hasLock()&&needsUnlock))return;
   runOnUiThread(()->{
    try{startActivity(StoryImage.create(Main.this,png));}
    catch(Exception failure){Toast.makeText(Main.this,DailyReminder.prefs(Main.this).getBoolean("bn",true)?"শেয়ার করা যায়নি":"Sharing unavailable",Toast.LENGTH_SHORT).show();}
   });
  }
  @JavascriptInterface public void save(String name,String data){
   runOnUiThread(()->{
    if(export!=null)return;
    export=data;
    startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
     .setType(name.endsWith(".json")?"application/json":"application/octet-stream").putExtra(Intent.EXTRA_TITLE,name),8);
   });
  }
 }
 private void speechResult(String text){
  web.evaluateJavascript("if(window.hishabSpeech)window.hishabSpeech("+org.json.JSONObject.quote(text)+")",null);
 }
 private void lockResult(int code,int result){
  if(code==81||code==82){
   authPending=false;
   if(result!=RESULT_OK){if(code==81)finish();return;}
   if(code==82){
    boolean next=!hasLock();
    getSharedPreferences("privacy",0).edit().putBoolean("lock",next).apply();shield(next);QuickWidget.set(this,"");
    Toast.makeText(this,next?(DailyReminder.prefs(Main.this).getBoolean("bn",true)?"অ্যাপ লক চালু হয়েছে":"App lock enabled"):(DailyReminder.prefs(Main.this).getBoolean("bn",true)?"অ্যাপ লক বন্ধ হয়েছে":"App lock disabled"),Toast.LENGTH_SHORT).show();
   }
   needsUnlock=false;reveal();arm();return;
  }
 }
 protected void onActivityResult(int code,int result,Intent data){
  if(code==81||code==82){lockResult(code,result);return;}
  if(code==9){
   java.util.ArrayList<String> matches=result==RESULT_OK&&data!=null?data.getStringArrayListExtra(android.speech.RecognizerIntent.EXTRA_RESULTS):null;
   speechResult(matches==null||matches.isEmpty()?"":matches.get(0));return;
  }
  Uri u=result==RESULT_OK&&data!=null?data.getData():null;
  if(code==7&&files!=null){files.onReceiveValue(u==null?null:new Uri[]{u});files=null;}
  if(code==8){
   String body=export;export=null;
   if(u!=null&&body!=null)new Thread(()->{
    try{
     try(OutputStream out=getContentResolver().openOutputStream(u)){out.write(body.getBytes(StandardCharsets.UTF_8));}
     runOnUiThread(()->Toast.makeText(this,(DailyReminder.prefs(Main.this).getBoolean("bn",true)?"ফাইল রাখা হয়েছে":"Export saved"),Toast.LENGTH_SHORT).show());
    }
    catch(Exception e){runOnUiThread(()->Toast.makeText(this,(DailyReminder.prefs(Main.this).getBoolean("bn",true)?"ফাইল রাখা যায়নি। আবার চেষ্টা করুন।":"Export failed. Please retry."),Toast.LENGTH_LONG).show());}
   }).start();
  }
 }
 protected void onDestroy(){web.destroy();super.onDestroy();}
}