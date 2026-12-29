# Longer Volume Bar for YouTube

A Chrome / Brave extension that stretches YouTube's volume bar across the free
space in the player controls. Hover the speaker icon as usual to open it.

In a 1400px wide window, the bar grows from 52px to roughly 320-425px in the
default view, 750px in theater mode and 810px in fullscreen.

## Install

1. Download this repository (**Code > Download ZIP**, then unzip it) or clone it:
   `git clone https://github.com/tez-97/Long-volume.git`
2. Open `chrome://extensions` (or `brave://extensions`).
3. Turn on **Developer mode**.
4. Click **Load unpacked** and select the `extension` folder.
5. Reload any open YouTube tabs.

Requires Chrome 111 or newer, or a Chromium browser based on it.

## Good to know

- It works on the regular player at `www.youtube.com`. Shorts, YouTube Music and
  videos embedded on other sites are not changed.
- In narrow windows with no free space, the bar keeps its original length.
- In fullscreen, the "more videos" button is hidden while the bar is open,
  because it would cover it.
- The extension collects no data and makes no network requests.
- It relies on YouTube's player markup, so a YouTube redesign may break it.

## License

[MIT](LICENSE)
