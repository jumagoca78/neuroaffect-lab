# Guía de Despliegue Seguro en AWS — NeuroAffect Lab

Esta aplicación es **100% client-side (SPA estática con WebGPU/WASM)**, lo que minimiza drásticamente la superficie de ataque en producción porque ningún video, audio ni registro crudo de teclado se envía a servidores externos.

> **Requisito obligatorio de navegador:** `getUserMedia()` (webcam/micrófono) y `Web Crypto PBKDF2` requieren **HTTPS** en producción. Tanto **AWS Amplify** como **Amazon CloudFront** proveen certificados TLS/HTTPS automáticos.

---

## Opción 1 (Recomendada para clases): AWS Amplify Hosting
1. Sube el proyecto a un repositorio privado o público en GitHub.
2. En la consola de **AWS Amplify** → *Create new app* → conecta tu repositorio.
3. Amplify detectará automáticamente el archivo [`amplify.yml`](../amplify.yml) en la raíz:
   - Ejecuta `npm ci`, `typecheck`, `lint`, `test:coverage` y `build` como *Quality Gate* antes de publicar.
   - Aplica automáticamente cabeceras de seguridad (`HSTS`, `CSP`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Permissions-Policy` limitando cámara/micrófono solo a `self`).
4. En *Rewrites and redirects*, agrega la regla SPA estándar (`</^[^.]+$|\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json|wasm)$)([^.]+$)/>` → `/index.html`, `200`).

---

## Opción 2 (Empresarial / Infraestructura Controlada): S3 Privado + CloudFront OAC + WAF
1. **Bucket S3 privado** (*Block all public access = ON*, cifrado SSE-S3/KMS).
2. Compila localmente con el gate completo:
   ```bash
   npm run qa
   aws s3 sync dist/ s3://<TU-BUCKET-PRIVADO> --delete
   ```
3. **Distribución Amazon CloudFront**:
   - Configura **Origin Access Control (OAC)** para que solo CloudFront pueda leer del bucket S3.
   - *Viewer Protocol Policy*: **Redirect HTTP to HTTPS**.
   - Crea la política de cabeceras usando [`aws/cloudfront-security-headers.json`](./cloudfront-security-headers.json):
     ```bash
     aws cloudfront create-response-headers-policy --response-headers-policy-config file://aws/cloudfront-security-headers.json
     ```
   - Adjunta la política creada al comportamiento por defecto de CloudFront.
   - *(Opcional)* Asocia **AWS WAF** con `AWSManagedRulesCommonRuleSet` y límite de tasa (*Rate-Based Rule*) para protección DDoS/bot.

---

## Nota de Arquitectura de Seguridad para Autenticación
- Actualmente la gestión de cuentas ([`src/storage/accountStore.ts`](../src/storage/accountStore.ts)) usa **PBKDF2-HMAC-SHA256 (100,000 iteraciones + sal aleatoria de 16 bytes)**, limitador de fuerza bruta, validación anti-Prototype-Pollution y protección contra CSV Formula Injection (`CWE-1236`), almacenando perfiles localmente en `localStorage`.
- Esto es ideal para laboratorios locales y privacidad por dispositivo sin costos de backend.
- **Si en el futuro deseas sincronización multi-dispositivo entre estudiantes y docentes en AWS**, reemplaza únicamente el adaptador `accountStore.ts` por **Amazon Cognito (User Pools + JWT)** y **API Gateway + DynamoDB** con permisos IAM de mínimo privilegio.
