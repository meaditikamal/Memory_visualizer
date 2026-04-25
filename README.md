# Dynamic Memory Management Visualizer

An interactive Flask web app for simulating paging, segmentation, and virtual memory. The dashboard includes step-by-step Canvas visualizations, page hit/fault statistics, address translation, demand paging, reset controls, speed control, and FIFO vs LRU comparison.

## Features

- Paging simulation with FIFO and LRU.
- Page hit, page fault, hit ratio, fault ratio, and memory usage stats.
- Step-by-step and auto-run animation.
- Segmentation layout with overlap validation.
- Logical to physical address translation.
- Virtual memory demand paging with RAM and disk visualization.
- FIFO vs LRU algorithm comparison.
- No database; simulation state is kept in memory.

## Folder Structure

```text
Project_OS/
  app.py
  requirements.txt
  README.md
  memory_visualizer/
    __init__.py
    routes.py
    services/
      paging.py
      segmentation.py
      virtual_memory.py
      comparison.py
    utils/
      validation.py
  templates/
    index.html
  static/
    css/styles.css
    js/
      api.js
      app.js
      paging.js
      segmentation.js
      virtualMemory.js
      visualization.js
      comparison.js
```

## Setup

1. Create and activate a virtual environment:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

2. Install dependencies:

```powershell
pip install -r requirements.txt
```

3. Run the app:

```powershell
python app.py
```

4. Open the dashboard:

```text
http://127.0.0.1:5000
```

## Usage

- Paging: enter frame count, reference string, and algorithm, then run. Use Next or Auto Run to move through each reference.
- Segmentation: edit segment rows, build the layout, then select a segment and offset to translate a logical address.
- Virtual Memory: enter memory frame count and reference string, then run demand paging.
- Comparison: enter a shared frame count and reference string to compare FIFO and LRU page faults.

Reference strings may be comma-separated or whitespace-separated, such as:

```text
7, 0, 1, 2, 0, 3, 0, 4
```

## API Endpoints

- `POST /api/paging/simulate`
- `POST /api/segmentation/simulate`
- `POST /api/segmentation/translate`
- `POST /api/virtual-memory/simulate`
- `POST /api/compare`
- `POST /api/reset`

All endpoints accept and return JSON.
