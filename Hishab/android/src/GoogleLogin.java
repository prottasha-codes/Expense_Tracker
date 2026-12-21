package org.hishab.local;

import android.app.Activity;
import android.credentials.*;
import android.os.*;
import java.util.function.Consumer;

// Android 14+ platform Credential Manager. Keep this class isolated on older devices.
final class GoogleLogin {
 private static final String PREFIX="com.google.android.libraries.identity.googleid.";
 private static final String CLIENT="84860309613-b75n113s78vl0q9lt8mvtuvl6hbn0nfq.apps.googleusercontent.com";
 static void choose(Activity activity,Consumer<String> finish){
  Bundle options=new Bundle();
  options.putString(PREFIX+"siwg.BUNDLE_KEY_SERVER_CLIENT_ID",CLIENT);
  options.putBoolean(PREFIX+"siwg.BUNDLE_KEY_AUTO_SELECT_ENABLED",false);
  options.putString(PREFIX+"BUNDLE_KEY_GOOGLE_ID_TOKEN_SUBTYPE",PREFIX+"TYPE_GOOGLE_ID_TOKEN_SIWG_CREDENTIAL");
  CredentialOption google=new CredentialOption.Builder(PREFIX+"TYPE_GOOGLE_ID_TOKEN_CREDENTIAL",options,new Bundle(options)).build();
  GetCredentialRequest request=new GetCredentialRequest.Builder(new Bundle()).addCredentialOption(google).build();
  activity.getSystemService(CredentialManager.class).getCredential(activity,request,null,activity.getMainExecutor(),
   new OutcomeReceiver<GetCredentialResponse,GetCredentialException>(){
    public void onResult(GetCredentialResponse result){
     finish.accept(result.getCredential().getData().getString(PREFIX+"BUNDLE_KEY_ID_TOKEN"));
    }
    public void onError(GetCredentialException error){finish.accept(null);}
   });
 }
}
