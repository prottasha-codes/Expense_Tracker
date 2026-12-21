package org.hishab.local;
import android.app.*;
import android.appwidget.*;
import android.content.*;
import android.widget.RemoteViews;
public class QuickWidget extends AppWidgetProvider {
 public static void set(Context c,String value){
  android.content.SharedPreferences s=DailyReminder.prefs(c);
  String day=DailyReminder.date();
  if(value.equals(s.getString("total64",""))&&day.equals(s.getString("day64","")))return;
  s.edit().putString("total64",value).putString("day64",day).apply();
  AppWidgetManager m=AppWidgetManager.getInstance(c);
  new QuickWidget().onUpdate(c,m,m.getAppWidgetIds(new ComponentName(c,QuickWidget.class)));
 }
 public void onUpdate(Context c,AppWidgetManager manager,int[] ids){
  String pkg=c.getPackageName();
  for(int id:ids){
   RemoteViews view=new RemoteViews(pkg,c.getResources().getIdentifier("quick","layout",pkg));
   if(!DailyReminder.prefs(c).getBoolean("bn",true)){view.setTextViewText(c.getResources().getIdentifier("add","id",pkg),"− Spend");view.setTextViewText(c.getResources().getIdentifier("income","id",pkg),"+ Earn");}
   android.content.SharedPreferences s=DailyReminder.prefs(c);
   int style=s.getInt("widget67",0);
   int[] colors={0xff252257,0xff07564d,0xff552889};
   view.setInt(c.getResources().getIdentifier("background67","id",pkg),"setBackgroundColor",colors[style/3]);
   for(String name:new String[]{"income","add","voice","garden"}){
    boolean money=name.equals("income")||name.equals("add");
    boolean show=style%3==0||(style%3==1)==money;
    view.setViewVisibility(c.getResources().getIdentifier(name,"id",pkg),show?0:8);
   }
   String total=s.getString("total64","");
   if(!total.isEmpty()&&!c.getSharedPreferences("privacy",0).getBoolean("lock",false)&&DailyReminder.date().equals(s.getString("day64","")))
    view.setTextViewText(c.getResources().getIdentifier("home","id",pkg),s.getString("day64","").substring(5)+"\n"+total);
   for(String action:new String[]{"home","add","income","voice","garden"}){
    Intent i=new Intent(c,Main.class).setAction(pkg+".quick."+action);
    view.setOnClickPendingIntent(c.getResources().getIdentifier(action,"id",pkg),
     PendingIntent.getActivity(c,0,i,PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT));
   }
   manager.updateAppWidget(id,view);
  }
 }
}
