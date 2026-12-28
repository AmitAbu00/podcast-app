"""Run the notebook's code cells in order, like Colab's Runtime > Run all.

Usage: python3 scripts/run_notebook.py [workdir]
Charts are drawn off screen. The output files land in workdir (default: a temp folder).
"""
import json, os, sys, tempfile

import warnings
import matplotlib
matplotlib.use("Agg")
warnings.filterwarnings("ignore", message=".*non-interactive.*")

here = os.path.dirname(os.path.abspath(__file__))
notebook = os.path.join(here, "..", "notebook", "podcast_data.ipynb")
workdir = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp()
cells = [c for c in json.load(open(notebook, encoding="utf-8"))["cells"] if c["cell_type"] == "code"]

os.chdir(workdir)
scope = {"__name__": "__main__"}
for n, cell in enumerate(cells, 1):
    print(f"--- cell {n} of {len(cells)}")
    exec(compile("".join(cell["source"]), f"cell {n}", "exec"), scope)
print("All", len(cells), "code cells ran without errors. Files in", workdir)
