package org.hishab.local;

import android.app.*;
import android.content.*;
import android.os.Build;
import java.util.Calendar;
import java.text.SimpleDateFormat;
import java.util.Locale;

public class DailyReminder extends BroadcastReceiver {
 static final String CHANNEL="expense_check";
 static SharedPreferences prefs(Context c){return c.getSharedPreferences("daily",0);}
 static String date(){return new SimpleDateFormat("yyyy-MM-dd",Locale.US).format(new java.util.Date());}
 static void schedule(Context c){
  AlarmManager alarms=c.getSystemService(AlarmManager.class);
  PendingIntent p=PendingIntent.getBroadcast(c,41,new Intent(c,DailyReminder.class).setAction("check"),PendingIntent.FLAG_IMMUTABLE);
  alarms.cancel(p);
  int hour=prefs(c).getInt("hour",-1);
  if(hour<0){c.getSystemService(NotificationManager.class).cancel(41);return;}
  Calendar when=Calendar.getInstance();
  when.set(Calendar.HOUR_OF_DAY,hour);when.set(Calendar.MINUTE,prefs(c).getInt("minute",0));when.set(Calendar.SECOND,0);when.set(Calendar.MILLISECOND,0);
  if(when.getTimeInMillis()<=System.currentTimeMillis())when.add(Calendar.DAY_OF_MONTH,1);
  alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,when.getTimeInMillis(),p);
 }
 public void onReceive(Context c,Intent intent){
  schedule(c);
  SharedPreferences s=prefs(c);
  int hour=s.getInt("hour",-1);
  Calendar now=Calendar.getInstance();
  if(now.get(Calendar.HOUR_OF_DAY)==hour&&now.get(Calendar.MINUTE)<s.getInt("minute",0))return;
  String due=s.getString("due","");boolean debt=!due.isEmpty()&&date().compareTo(due)>=0;
  int hint=s.getBoolean("smart61",false)?s.getInt("hint",0):0;
  if(!"check".equals(intent.getAction())||hour<0||Calendar.getInstance().get(Calendar.HOUR_OF_DAY)<hour||(hint==0&&!debt&&date().equals(s.getString("entry","")))||date().equals(s.getString("shown","")))return;
  NotificationManager manager=c.getSystemService(NotificationManager.class);
  if(!manager.areNotificationsEnabled())return;
  boolean bn=s.getBoolean("bn",true);
  manager.createNotificationChannel(new NotificationChannel(CHANNEL,"Hishab",NotificationManager.IMPORTANCE_DEFAULT));
  PendingIntent open=PendingIntent.getActivity(c,41,new Intent(c,Main.class),PendingIntent.FLAG_IMMUTABLE);
  Notification n=new Notification.Builder(c,CHANNEL).setSmallIcon(android.R.drawable.ic_dialog_info)
   .setContentTitle("Hishab").setContentText(debt?(bn?"ফেরতের তারিখ হয়েছে। হিসাব দেখুন।":"A repayment is due. Check Hishab."):hint==3?(bn?"বাগানে সাফল্য দেখুন।":"See your garden milestone."):hint==1?(bn?"বাজেটের সীমা দেখে নিন।":"Check your budget limit."):hint==2?(bn?"সঞ্চয়ের লক্ষ্য দেখুন।":"Review your savings goals."):bn?"আজকের কোনো খরচ লিখতে বাকি আছে?":"Any expenses to record today?")
   .setVisibility(Notification.VISIBILITY_PRIVATE).setAutoCancel(true).setContentIntent(open).build();
  try{manager.notify(41,n);s.edit().putString("shown",date()).apply();}catch(SecurityException ignored){}
 }
}
