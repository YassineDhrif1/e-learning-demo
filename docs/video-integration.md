Goal

Prepare backend + deployment steps for secure video hosting and processing.

Overview

- Upload flow: frontend uploads original video + metadata to backend. Backend stores original in a safe location and enqueues processing.
- Processing: a worker runs FFMPEG to transcode originals to 720p MP4 (H.264 + AAC). Processed files are written to a protected directory served by Nginx.
- Delivery: Nginx serves processed files from a protected location. Backend issues short-lived signed URLs for each video request to prevent hotlinking.

Backend endpoints (suggested)

- POST /api/videos/upload
  - Accepts multipart/form-data: video file, pdf file, title, description, gradeId, subjectCode
  - Auth: cookie/JWT
  - Response: video metadata record id, processing status

- GET /api/videos/:id/metadata
  - Returns metadata and signed URL for playback (if processed)

- GET /api/videos/:id/signed-url
  - Returns a short-lived signed URL pointing to Nginx for the requested resolution

Processing

- Use FFMPEG to transcode to 720p: ffmpeg -i input -vf "scale=-2:720" -c:v libx264 -preset medium -crf 23 -c:a aac -b:a 128k output.mp4
- Optionally generate HLS variants and thumbnails.
- Store processed outputs under /var/www/videos/<gradeId>/<subjectCode>/ with strict filesystem permissions.

Nginx

- Configure an internal location to serve files and protect with signed tokens (e.g., ngx_http_secure_link_module or implement token check in backend and use X-Accel-Redirect to internal location).
- Example: backend validates token then responds with header `X-Accel-Redirect: /internal_videos/<path>` so Nginx serves the file without exposing real path.

Security

- Use short-lived signed URLs or X-Accel-Redirect to prevent direct linking.
- Ensure CORS and referer checks as needed.
- Use HTTPS and restrict access to upload endpoints.

Notes

- Current frontend saves video/pdf as data URLs in localStorage for development. Replace `VideoService` with real API calls once backend endpoints exist.
- When you're ready, I can scaffold the backend endpoints and a minimal worker for FFMPEG processing.
