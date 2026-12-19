package org.hishab.local;
import android.app.Notification;
import android.content.*;
import android.provider.Telephony;
import android.service.notification.*;
import android.os.Bundle;
import java.time.*;
import java.util.UUID;
import org.json.*;

public class SalaryListener extends NotificationListenerService {
 public void onNotificationPosted(StatusBarNotification sb){
  SharedPreferences p=getSharedPreferences("salary",0);
  String sender=p.getString("sender","");
  if(sender.isEmpty()||!sb.getPackageName().equals(Telephony.Sms.getDefaultSmsPackage(this)))return;
  Notification n=sb.getNotification();
  if((n.flags&Notification.FLAG_GROUP_SUMMARY)!=0)return;
  Bundle extras=n.extras;
  if(extras==null||!sender.equalsIgnoreCase(extras.getCharSequence(Notification.EXTRA_TITLE,"").toString().trim()))return;
  String text=extras.getCharSequence(Notification.EXTRA_BIG_TEXT,"").toString();
  if(text.isEmpty())text=extras.getCharSequence(Notification.EXTRA_TEXT,"").toString();
  String amount=Salary.detect(text);
  if(amount==null)return;
  String date=Instant.ofEpochMilli(sb.getPostTime()).atZone(ZoneId.systemDefault()).toLocalDate().toString();
  String wallet=p.getString("wallet","Bank");
  String signature=date+"-"+wallet+"-"+amount;
  synchronized(SalaryListener.class){
   try{
    if(!sender.equals(p.getString("sender","")))return;
    JSONArray seen=new JSONArray(p.getString("seen","[]")),waiting=new JSONArray(p.getString("queue","[]"));
    for(int i=0;i<seen.length();i++)if(signature.equals(seen.optString(i)))return;
    if(waiting.length()>=20)return;
    seen.put(signature);
    if(seen.length()>60)seen.remove(0);
    waiting.put(new JSONObject().put("amount",amount).put("date",date).put("wallet",wallet).put("id",UUID.randomUUID().toString()));
    p.edit().putString("seen",seen.toString()).putString("queue",waiting.toString()).apply();
    sendBroadcast(new Intent(getPackageName()+".SALARY").setPackage(getPackageName()));
   }catch(JSONException ignored){}
  }
 }
}
