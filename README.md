# NeuroAffect Lab — Multimodal Biosignal Emotion & Stress Classifier

100% client-side multimodal affective computing workbench built for **Research** and **Software Quality (ISO/IEC 25010)** university courses. Runs completely in the browser using WebAssembly, WebGL/WebGPU, and the Web Audio API—**zero raw video, audio, or keystrokes leave the user's device**.

## Core Capabilities
- **5 Multimodal Biosignal Engines**
  - **Webcam Micro-Expressions + rPPG + Head Pose** (`@mediapipe/tasks-vision` 478-pt FaceMesh, 52 ARKit blendshapes → FACS Action Units incl. AU23 lip press & asymmetry, 40–333 ms micro-expression spotter, forehead green-channel rPPG Heart Rate & HRV RMSSD, 3D Euler Head Pose).
  - **Webcam Eye Gaze** (iris scanpath, Fixation Stability, Saccade Velocity, Blink Rate, Blink Duration, PERCLOS drowsiness %).
  - **Voice / Speech Emotion (SER)** (Web Audio API FFT, 13-band MFCCs, F0 pitch, Jitter %, Shimmer %, HNR dB, speaking rate, pause ratio).
  - **Keyboard Dynamics** (dwell/flight time, WPM, key rollover fluency, hesitation pauses >1.5s, burst length, `Ctrl+Z` undo clusters, backspace error rate).
  - **Mouse Kinematics** (velocity, acceleration, jerk/tremor, path efficiency, scroll thrashing reversals, hover hesitation, overshoots, sub-movement peaks).
- **Multimodal Fusion & Personal ML Calibration**
  - Confidence-weighted late fusion mapped to **Russell's Circumplex (Valence × Arousal)**, **Stress Index**, **Cognitive Load**, **Cross-Modal Incongruence**, and **10-second Resting Baseline Z-Score**.
  - In-browser trainable 26-D Neural Network (`26 → 20 LeakyReLU → 6 Softmax`) with **Stratified 75/25 Train/Test Split**, **6×6 Confusion Matrix**, **Macro-F1**, **Overfit Gap**, and live `p50/p95` latency HUD.
- **Classroom & Semester Workflow**
  - **Vibecoding-Style Kanban Semester Tracker** (4 columns, ISO/IEC 25010 tags, checklists, live biosignal snapshot attachment, CSV/JSON export).
  - **User Accounts & Roles** (Student / Instructor profiles with PBKDF2-HMAC-SHA256 100k iterations, brute-force lockout, safe JSON backup/restore).
  - **Multi-Language (`EN` / `ES` / `DE`)**, **Dark / Clear Mode**, and **6-step First-Time Guided Tutorial**.

## Quick Start
```bash
npm ci
npm run dev
```

## Professional QA & Security Gate
```bash
npm run qa            # Runs typecheck + lint + test:coverage (>=80%) + production build
npm run security:audit
```

## AWS Deployment
Ready for **AWS Amplify Hosting** (`amplify.yml`) or **Amazon S3 Private Bucket + CloudFront OAC + Response Headers Policy** (`aws/cloudfront-security-headers.json`). See [`aws/AWS_DEPLOYMENT_SECURITY_GUIDE.md`](aws/AWS_DEPLOYMENT_SECURITY_GUIDE.md) for step-by-step deployment instructions.
