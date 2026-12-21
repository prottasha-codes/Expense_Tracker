param([string]$Tools,[string]$Platform,[string]$Output,[string]$Key,[string]$Esbuild="$PSScriptRoot/bundle/node_modules/.bin/esbuild.cmd")
$ErrorActionPreference='Stop'
function Assert-Build {if($LASTEXITCODE -ne 0){throw 'Android build failed'}}
if(!$Tools -or !$Platform -or !$Output -or !$Key -or !$env:HISHAB_SIGN){throw 'See README for required build arguments.'}
if(Test-Path $Output){throw 'Use a new output directory outside the project for each build.'}
if(!(Test-Path $Esbuild)){throw 'Run npm ci --prefix android/bundle first.'}
$root=(Resolve-Path "$PSScriptRoot/..").Path
$env:NODE_PATH="$root/node_modules;"+$env:NODE_PATH
$jar=Join-Path $Platform 'android.jar'
$classes=Join-Path $Output 'classes'
New-Item -Type Directory -Path $classes -Force|Out-Null
$src=Get-ChildItem "$PSScriptRoot/src/*.java"
javac -encoding UTF-8 -source 8 -target 8 -classpath $jar -d $classes $src.FullName
Assert-Build
$compiled=Get-ChildItem $classes -Recurse -Filter '*.class'
java -cp "$Tools/lib/d8.jar" com.android.tools.r8.D8 --min-api 26 --lib $jar --output $Output $compiled.FullName
Assert-Build
New-Item -ItemType Directory -Path "$Output/res/drawable" -Force|Out-Null
Copy-Item "$PSScriptRoot/res/*" "$Output/res" -Recurse -Force
Copy-Item "$PSScriptRoot/../app/icons/icon-192.png" "$Output/res/drawable/icon.png"
& "$Tools/aapt2.exe" compile --dir "$Output/res" -o "$Output/res.zip"
Assert-Build
& "$Tools/aapt2.exe" link "$Output/res.zip" -I $jar --manifest "$PSScriptRoot/AndroidManifest.xml" -o "$Output/base.apk"
Assert-Build
$assets=Join-Path $Output "assets"
New-Item -Type Directory -Path $assets -Force|Out-Null
Copy-Item "$PSScriptRoot/../app/*" -Destination $assets -Recurse -Force
& $Esbuild "$assets/js/home.js" --bundle --format=esm --platform=browser --target=chrome90 --minify --external:./firebase.js --outfile="$assets/js/home.js" --allow-overwrite
Assert-Build
$adapter=[IO.File]::ReadAllText("$assets/js/firebase.js") -replace 'https://www.gstatic.com/firebasejs/11.10.0/firebase-(app|auth|firestore).js','firebase/$1'
$adapter=$adapter.Replace('browserSessionPersistence','browserLocalPersistence').Replace('getFirestore(app)','initializeFirestore(app,{experimentalForceLongPolling:true})').Replace('import {getFirestore,','import {initializeFirestore,')
[IO.File]::WriteAllText("$assets/js/firebase.js",$adapter)
& $Esbuild "$assets/js/firebase.js" --bundle --format=esm --platform=browser --minify --outfile="$assets/js/firebase.js" --allow-overwrite
Assert-Build
[IO.File]::WriteAllText("$assets/index.html",[IO.File]::ReadAllText("$assets/index.html").Replace("frame-src https://hishab-expense-tracker.firebaseapp.com", "frame-src 'none'").Replace(" https://www.gstatic.com https://apis.google.com;", "; connect-src 'self' https://firestore.googleapis.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com;"))
jar --update --file "$Output/base.apk" -C $Output classes.dex -C $Output assets
Assert-Build
& "$Tools/zipalign.exe" -f 4 "$Output/base.apk" "$Output/aligned.apk"
Assert-Build
if(!($env:HISHAB_SIGN)){throw 'Set HISHAB_SIGN for the local preview keystore.'}
if(!(Test-Path $Key)){
 keytool -genkeypair -alias preview -keystore $Key -keyalg RSA -keysize 2048 -dname 'CN=Hishab Local Preview' -validity 3650 -storepass:env HISHAB_SIGN
 Assert-Build
}
java -jar "$Tools/lib/apksigner.jar" sign --ks $Key --ks-pass env:HISHAB_SIGN --out "$Output/Hishab-7.2-Public-Beta.apk" "$Output/aligned.apk"
Assert-Build
java -jar "$Tools/lib/apksigner.jar" verify --verbose "$Output/Hishab-7.2-Public-Beta.apk"
Assert-Build

