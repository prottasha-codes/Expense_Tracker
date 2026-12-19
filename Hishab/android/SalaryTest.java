package org.hishab.local;
public class SalaryTest {
 public static void main(String[] args){
  String[][] cases={
   {"BDT 25,000 Salary credited. Available balance BDT 50,000","25000"},
   {"Your Salary of Tk. 1,20,000.50 has been credited","120000.5"},
   {"বেতন জমা ৳২৫,০০০","25000"},
   {"বেতন ২৫০০০ টাকা জমা হয়েছে","25000"},
   {"Salary credited BDT 0",null},
   {"Salary credited BDT 200 BDT 300",null},
   {"Salary debit Tk 25000",null},
   {"OTP 123456 salary credited Tk 200",null},
   {"Salary credit failed BDT 400",null},
   {"Received Tk 150",null},
   {"Salary will be credited BDT 200",null},
   {"Payroll received BDT 1,20",null}
  };
  int i=0;
  for(String[] c:cases){
   i++;
   if(!java.util.Objects.equals(Salary.detect(c[0]),c[1]))throw new AssertionError("Case "+i);
  }
  System.out.println(i+" salary tests passed");
 }
}
