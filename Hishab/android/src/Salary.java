package org.hishab.local;
import java.util.Locale;
import java.util.regex.*;
import java.math.BigDecimal;

public final class Salary {
 static final Pattern AMOUNT=Pattern.compile("(?:bdt|tk\\.?|৳)\\s*([0-9][0-9,]*(?:\\.\\d{1,2})?)(?![\\d,]|\\.\\d)|([0-9][0-9,]*(?:\\.\\d{1,2})?)\\s*টাকা");
 public static String detect(String raw){
  String s=raw.toLowerCase(Locale.ROOT);
  for(int i=0;i<10;i++)s=s.replace((char)('০'+i),(char)('0'+i));
  if(Pattern.compile("otp|password|verification|\\bpin\\b|code|token|secret|failed|pending|revers|debited|declined|withdraw|loan|will be|পিন|কোড|ওটিপি|পাসও|ব্যর্থ|কাটা|কেটে|হবে").matcher(s).find())return null;
  String body=s.split("\\b(?:balance|bal|available)\\b|ব্যালেন্স",2)[0];
  if(!Pattern.compile("\\bsalary\\b|\\bpayroll\\b|বেতন").matcher(body).find()||
    !Pattern.compile("credited|received|deposited|জমা|পেয়েছেন|পেয়েছেন").matcher(body).find())return null;
  Matcher m=AMOUNT.matcher(body);
  if(!m.find())return null;
  String n=m.group(1)!=null?m.group(1):m.group(2);
  if(m.find()||!n.matches("(?:\\d+|\\d{1,3}(?:,\\d{3})+|\\d{1,2}(?:,\\d{2})+,\\d{3})(?:\\.\\d{1,2})?"))return null;
  BigDecimal amount=new BigDecimal(n.replace(",",""));
  return amount.signum()>0&&amount.compareTo(new BigDecimal("1000000000000"))<0?amount.stripTrailingZeros().toPlainString():null;
 }
}
