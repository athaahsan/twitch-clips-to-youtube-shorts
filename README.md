# Twitch Clips to YouTube Shorts Automation

A private n8n automation workflow that repurposes Twitch Clips into YouTube Shorts end-to-end.

The workflow fetches recent Twitch Clips from a selected streamer, checks whether each clip has already been processed, downloads the clip, formats it into a vertical Shorts layout, generates a title overlay, transcribes the audio with Groq Whisper, creates animated `.ass` subtitles, burns the subtitles into the final video, uploads it to YouTube, cleans up temporary files, and stores the processed clip ID to avoid duplicate uploads.

This repository is a **portfolio case study**, not a plug-and-play public template. The original production workflow runs in a private self-hosted environment and depends on private credentials, local server paths, external services, and a custom title-generation script.

---

## Example Outputs

The workflow has been used to generate Shorts on these channels:

- [JiddyClips-67](https://www.youtube.com/@JiddyClips-67)
- [MoodaClips-67](https://www.youtube.com/@MoodaClips-67)

---

## What This Workflow Does

The workflow automates the full process of turning Twitch Clips into YouTube Shorts:

1. Runs on a schedule.
2. Selects a target Twitch streamer.
3. Fetches recent Twitch Clips from the Twitch Helix API.
4. Splits the fetched clips into individual workflow items.
5. Checks a database to skip clips that were already uploaded.
6. Retrieves Twitch game metadata and builds a hashtag.
7. Generates a safe local filename for the clip.
8. Downloads the clip using `yt-dlp`.
9. Gets a low-resolution media URL for speech-to-text.
10. Sends the clip to Groq Whisper for transcription with word-level timestamps.
11. Creates a blurred vertical background using FFmpeg.
12. Generates a title overlay image using a local Node.js script.
13. Composes the vertical Shorts layout.
14. Generates animated `.ass` subtitles.
15. Burns subtitles into the final video.
16. Loads the final video file into n8n.
17. Uploads the result to YouTube.
18. Deletes temporary media files.
19. Saves the processed Twitch clip ID to the database.

---

## Tech Stack

- **Automation Orchestration:** n8n
- **Twitch Data:** Twitch Helix API
- **Deduplication / Persistence:** Supabase
- **Video Downloading:** yt-dlp
- **Download Acceleration:** aria2c
- **Video Processing:** FFmpeg
- **Speech-to-Text:** Groq Whisper
- **Subtitle Format:** ASS subtitles
- **Title Overlay Generation:** Node.js script using `canvas`, `emoji-regex`, and Twemoji CDN
- **Publishing:** YouTube API
- **Runtime Environment:** Self-hosted server / mini PC

---

## Architecture

    Schedule Trigger
        ↓
    Set Target Streamer
        ↓
    Get Twitch User ID
        ↓
    Fetch Recent Twitch Clips
        ↓
    Prepare Clip Items
        ↓
    Process Clips One by One
        ↓
    Check Clip in Database
        ↓
    Is New Clip?
        ↓
    Get Twitch Game Name
        ↓
    Build Game Hashtag
        ↓
    Generate Safe Filename
        ↓
    Download Twitch Clip
        ↓
    Get Low-Res Clip URL for STT
        ↓
    Transcribe Clip with Groq
        ↓
    Create Blurred Vertical Background
        ↓
    Prepare Title Text
        ↓
    Generate Title Overlay PNG
        ↓
    Compose Vertical Short Layout
        ↓
    Generate ASS Subtitles
        ↓
    Convert ASS Text to File
        ↓
    Write ASS Subtitle File
        ↓
    Burn Subtitles into Final Video
        ↓
    Load Final Video File
        ↓
    Upload Short to YouTube
        ↓
    Delete Temporary Files
        ↓
    Save Processed Clip to Database

---

## Workflow Screenshots

### Full Workflow Overview

The full workflow is wide, so this overview shows the complete pipeline at a high level. The following screenshots break it down into readable sections.

![Full workflow overview](./screenshots/01-full-workflow-overview.png)

---

### 1. Fetch Clips and Avoid Duplicates

This section starts the workflow, sets the target streamer, fetches recent Twitch Clips, prepares each clip as an individual item, and checks the database to avoid processing the same clip more than once.

![Fetch and dedupe](./screenshots/02-fetch-and-dedupe.png)

Main responsibilities:

- Run the workflow on schedule.
- Set the target streamer.
- Get the Twitch user ID.
- Fetch recent clips from Twitch.
- Split clips into processable items.
- Check whether a clip already exists in the database.
- Continue only if the clip is new.

---

### 2. Metadata and Clip Download

This section enriches the clip with game metadata, builds a YouTube hashtag, generates a safe filename, and downloads the Twitch Clip locally.

![Metadata and download](./screenshots/03-metadata-and-download.png)

Main responsibilities:

- Fetch the Twitch game name.
- Convert the game name into a hashtag.
- Generate a safe filename from the Twitch clip title.
- Download the clip using `yt-dlp`.
- Use `aria2c` as the external downloader for faster and more reliable downloads.

---

### 3. Speech-to-Text

This section gets a low-resolution direct media URL and sends it to Groq Whisper for transcription with word-level timestamps.

![Transcription](./screenshots/04-transcription.png)

Main responsibilities:

- Get a lightweight media URL for transcription.
- Send the media URL directly to Groq.
- Request `verbose_json` output.
- Request word-level timestamps.
- Provide timestamped words for subtitle generation.

---

### 4. Video Composition

This section converts the original Twitch Clip into a vertical Shorts layout. It creates a blurred background, prepares the title text, generates a title overlay image, and composes the final vertical layout.

![Video composition](./screenshots/05-video-composition.png)

Main responsibilities:

- Create a 1080x1920 blurred background.
- Keep the original clip visible in the foreground.
- Wrap long titles into readable lines.
- Generate a title overlay image with a local Node.js script.
- Combine the blurred background, original video, audio, and title overlay with FFmpeg.

---

### 5. Subtitles, Upload, and Cleanup

This section generates animated `.ass` subtitles, burns them into the video, uploads the final Short to YouTube, deletes temporary files, and records the processed clip in the database.

![Subtitles upload and cleanup](./screenshots/06-subtitles-upload-cleanup.png)

Main responsibilities:

- Convert Groq word timestamps into ASS subtitle timing.
- Generate per-word animated subtitle lines.
- Write the `.ass` subtitle file to disk.
- Burn subtitles into the final video using FFmpeg.
- Load the final video file into n8n.
- Upload the video to YouTube.
- Delete temporary files.
- Save the processed Twitch clip ID to prevent duplicate uploads.

---

## Redacted Workflow Export

A redacted n8n workflow export is included for structural reference:

[`workflow.structure.redacted.json`](./workflow.structure.redacted.json)

This file is **not intended to run directly without configuration**.

Sensitive or environment-specific values were removed or replaced, including:

- Twitch access token
- Twitch client ID
- n8n credential IDs
- n8n instance ID
- private account-specific credential references

The export is included so the workflow structure can be inspected without exposing private credentials or production infrastructure.

---

## Title Overlay Script

The workflow uses a local Node.js script to generate the title overlay image before FFmpeg composes the final vertical video.

The script is included here:

[`scripts/generate-title.js`](./scripts/generate-title.js)

This script takes the wrapped clip title from n8n, renders it into a `title.png` image, and places that image above the video during the FFmpeg composition step.

The script uses:

- `canvas` for drawing the title text into a PNG image
- `emoji-regex` to detect emojis in the title
- Twemoji CDN images to render emojis consistently
- a local Montserrat ExtraBold font path for the text style

In this repository, the script writes `title.png` to the current working directory. In the production workflow, the SSH node runs the script from the expected server directory so FFmpeg can read the generated title image during the composition step.

---

## Repository Scope

This repository is a case study, not a reusable n8n template.

The production workflow depends on:

- a self-hosted n8n instance
- SSH access to a media-processing server
- local `yt-dlp`, `aria2c`, FFmpeg, and Node.js installations
- Twitch API credentials
- Groq API credentials
- Supabase credentials and table setup
- YouTube OAuth credentials
- a local title overlay generation script
- local working directories for temporary media files

Because of those dependencies, this repository focuses on explaining the workflow architecture, implementation decisions, screenshots, example outputs, and a redacted workflow structure.

---

## Implementation Highlights

### Deduplication

The workflow checks a database before processing each clip. If a Twitch clip ID already exists, the workflow skips it and moves to the next clip.

This prevents duplicate YouTube uploads when the same clip appears in multiple scheduled runs.

### Media Processing

The workflow uses FFmpeg to transform horizontal Twitch Clips into vertical Shorts format.

The video composition process includes:

- blurred vertical background
- centered original clip
- title overlay
- final subtitle burn-in

### Word-Level Subtitles

Groq Whisper returns word-level timestamps. A Code node converts those timestamps into `.ass` subtitle events with a simple pop animation.

This allows each word to appear in sync with the spoken audio.

### Local File Cleanup

After upload, the workflow removes temporary files such as:

- downloaded source clip
- blurred background video
- semi-final composition
- subtitle file
- final rendered video

This keeps the server from accumulating large media files over time.

---

## Notes

This workflow was built as a practical automation experiment for learning and demonstrating real-world AI automation, media processing, API orchestration, and workflow reliability.

It is shared as a portfolio project to show the design and engineering behind the system, not as a one-click public automation product.