# Flower Heart

The original Python desktop animation: a beating heart made of 5,736 spider lilies, with a blue flower inside.

## Run

Requires 64-bit Python 3.10 or newer, Tk, and a C compiler. The script installs its Python packages into `~/.python-flowers` on first launch.

```bash
python3 flower_heart.py
```

To add a dedication:

```bash
python3 flower_heart.py --for "Name"
```

Press **F** for full screen, **R** to replay, **T** to toggle text, and **Esc** to close.

The program was tested on Linux with Python 3.14.8. Its window opened and the renderer produced a valid JPEG frame.

The script is licensed under CC BY-NC 4.0, as stated in its header.
