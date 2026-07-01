# TotalTime ⏳

**TotalTime** is a lightweight, privacy-focused Google Chrome extension built to solve a single problem: calculating the exact total playback duration of all videos currently sitting in your YouTube "Watch Later" playlist.



Instead of adding up video runtimes in your head, TotalTime dynamically aggregates them and displays the total sum seamlessly right inside the YouTube (desktop) user interface.





## Features

* **Seamless UI Integration:** Blends directly into YouTube's native design system, appearing cleanly to the right of the playlist filter selectors.
* **Smart Dynamic Updates:** Automatically recalculates and updates the total runtime in real-time as you scroll down and new videos lazy-load.
* **Clean Formatting:** Displays the runtime rounded to the nearest minute in an easy-to-read `xx h xx min` format (e.g., `3 h 24 min`).
* **Privacy First:** Features a zero-tracking architecture. It runs entirely locally in your browser, communicates with no external servers, and collects no user metrics.





## Installation Instructions

Because this utility is shared open-source outside of the Chrome Web Store, you can easily load it manually using Chrome's Developer Mode:

1. **Download the Code:**

   * Click the green **Code** button at the top of this repository page and select **Download ZIP**.
   * Extract the downloaded `.zip` file into a permanent folder on your computer (name it `TotalTime`).
2. **Open Extensions Page:**

   * Open Google Chrome and navigate to `chrome://extensions/` by typing it into your address bar.
3. **Enable Developer Mode:**

   * In the upper-right corner of the Extensions page, toggle the **Developer mode** switch to **ON**.
4. **Load the Extension:**

   * Click the **Load unpacked** button in the top-left corner.
   * Select the extracted `TotalTime` folder containing your `manifest.json` and `content.js` files.



## How to Use

1. Navigate to your YouTube Watch Later playlist: `https://www.youtube.com/playlist?list=WL`
2. Look at the filter/sorting bar right above your video list.
3. You will see your new custom metric: **"Total play time: xx h xx min"** perfectly aligned to the right of the "Manual" sorting dropdown.



## License

This project is open-source and freely available to all. Feel free to modify, fork, or adapt it to your own needs!

