# Netzual — APK Android (Capacitor)

Contenedor nativo Android de **Netzual**. Carga la app en vivo desde **https://netzual.online**,
así cada cambio que despliegues en la web aparece en el APK sin recompilar.

- **appId**: `online.netzual.app`  ·  **Nombre**: Netzual
- Icono + splash con el rayo de Netzual ya generados (todas las densidades).
- Proyecto Android listo en `android/`.

---

## ⭐ ¿Sin Android Studio? Sí. Tres formas (de más fácil a más control)

### Opción A — Instalar YA en el teléfono (0 tiendas, 0 compilar)
Netzual ya es una **PWA**. En el teléfono abre **netzual.online** en Chrome →
menú ⋮ → **“Instalar app” / “Agregar a pantalla de inicio”**. Queda un icono de
Netzual y abre en pantalla completa como una app. Para compartirla: manda el link.
*(Es lo más rápido para “compartir la app” hoy mismo.)*

### Opción B — Play Store con PWABuilder (en el navegador, sin instalar nada)  ← recomendada
1. Entra a **https://www.pwabuilder.com** y pega **https://netzual.online**.
2. Pulsa **Package for stores → Android**. Genera un paquete **listo para Play**
   (TWA, ya firmado con la llave que te da; guarda esa llave).
3. Descarga el `.aab`, súbelo a **Play Console** (cuenta dev ~$25 única vez).
No necesitas Android Studio ni compilar nada localmente.

### Opción C — Compilar el APK en la nube con GitHub Actions (este proyecto)
Ya incluye el workflow `.github/workflows/build-apk.yml`.
1. Sube esta carpeta a un repo de GitHub (`git remote add origin ... && git push`).
2. En la pestaña **Actions** verás “Compilar APK de Netzual”. Con cada push compila
   solo y deja el **app-debug.apk** en *Artifacts* para descargar e instalar/compartir.
3. Para el `.aab` firmado de Play Store: añade los Secrets (KEYSTORE_BASE64, etc.,
   ver el workflow) y ejecútalo con **Run workflow**.
Todo pasa en los servidores de GitHub; tu PC no compila nada.

> **Nota importante**: las opciones B y C envuelven **netzual.online en vivo**. Cualquier
> cambio que despliegues en la web aparece en la app sin recompilar.

---

## 1) Requisitos para compilar en TU PC (opcional — solo si NO usas A/B/C)
Instala en tu PC:
- **Android Studio** (incluye el SDK de Android y Gradle): https://developer.android.com/studio
- **JDK 17** (Android Studio ya trae uno; si compilas por consola, usa el suyo).

En Android Studio: abre **SDK Manager** y asegúrate de tener *Android SDK Platform 35* (Android 15) y *Android SDK Build-Tools*. (Play Store exige apuntar a API 35.)

## 2) Abrir el proyecto
Desde esta carpeta (`netzual-apk`):
```bash
npm install          # si no lo has hecho
npx cap open android # abre el proyecto en Android Studio
```
(O en Android Studio: **Open** → elige la carpeta `netzual-apk/android`.)
Deja que termine el *Gradle sync* la primera vez (baja dependencias).

## 3) Probar en tu teléfono o emulador (APK de depuración)
- Conecta el teléfono con **Depuración USB** activada (o abre un emulador).
- En Android Studio pulsa **Run ▶**. Se instala y abre Netzual.
- Para un APK suelto que puedas compartir/instalar: menú **Build → Build Bundle(s)/APK(s) → Build APK(s)**.
  Queda en `android/app/build/outputs/apk/debug/app-debug.apk`.
  Ese APK sirve para probar y compartir a mano (no para Play Store).

## 4) Firmar para Play Store (una sola vez: crea tu llave)
Play Store exige el paquete **firmado** y en formato **AAB**.

**a. Crea tu keystore** (guárdalo MUY bien; sin él no podrás actualizar la app nunca):
```bash
keytool -genkey -v -keystore netzual-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias netzual
```
Te pedirá una contraseña y algunos datos. Anótalos.

**b. Configura la firma**: crea el archivo `android/keystore.properties` (NO lo subas a git) con:
```properties
storeFile=../../netzual-release.jks
storePassword=TU_CONTRASEÑA
keyAlias=netzual
keyPassword=TU_CONTRASEÑA
```
Y en `android/app/build.gradle`, dentro de `android { ... }`, añade antes de `buildTypes`:
```gradle
def kp = new Properties()
def kpf = rootProject.file("keystore.properties")
if (kpf.exists()) kp.load(new FileInputStream(kpf))
signingConfigs {
    release {
        if (kpf.exists()) {
            storeFile file(kp['storeFile'])
            storePassword kp['storePassword']
            keyAlias kp['keyAlias']
            keyPassword kp['keyPassword']
        }
    }
}
```
Y en `buildTypes { release { ... } }` agrega:
```gradle
signingConfig signingConfigs.release
```

## 5) Generar el AAB para subir a Play Store
En Android Studio: **Build → Generate Signed Bundle / APK → Android App Bundle** (usa tu keystore),
o por consola dentro de `android/`:
```bash
./gradlew bundleRelease      # en Windows:  gradlew.bat bundleRelease
```
El archivo queda en `android/app/build/outputs/bundle/release/app-release.aab`.

## 6) Subir a Google Play
- Crea tu cuenta de desarrollador (pago único ~$25): https://play.google.com/console
- Crea la app, sube el **.aab**, completa ficha (nombre, descripción, capturas, icono 512×512,
  gráfico destacado 1024×500, política de privacidad — pon la URL de tu política).
- Google revisa y publica (suele tardar de horas a pocos días).

> Icono 512×512 para la ficha: usa `assets/icon-only.png` (redúcelo a 512 si hace falta).

---

## Cambiar algo del contenedor
- **A qué URL apunta**: `capacitor.config.json → server.url`.
- **Regenerar iconos/splash**: edita `generate-icons.mjs`, corre `node generate-icons.mjs`
  y luego `npx capacitor-assets generate --android`, después `npx cap sync android`.
- **Tras cualquier cambio de config o assets**: `npx cap sync android`.

## Notas
- El APK muestra siempre la versión desplegada en netzual.online (no hay que recompilar por cada cambio de la web).
- La ubicación (sugerencias por cercanía) pedirá permiso al usuario; el resto (fotos, videos) usa el selector del sistema.
- Para notificaciones push nativas más adelante: se añade `@capacitor/push-notifications` + Firebase/FCM (otra fase).
