"""Render docs/assets/demo.gif: an animated graph of a feature workflow run.

The plan feeds swarm, swarm fans out one implementer per Work Unit in parallel,
and their results join for swarm's checks and the review.

Requires Pillow. Run from the repo root: python scripts/render-demo-gif.py
"""

from dataclasses import dataclass
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

# Drawn at 2x so the README, which displays it at width 860, stays sharp on HiDPI screens.
# All coordinates below are in display pixels; S() converts them to drawing pixels.
SCALE = 2
WIDTH, HEIGHT = 860, 672
PAD = 22
BG, FG, DIM, NODE_BG = "#1e1f24", "#d8dae0", "#7d828f", "#26282f"
COLORS = {
    "fg": FG, "dim": DIM, "user": "#8fc1ff", "ok": "#7fd67f", "warn": "#f0c060", "bad": "#ff7b72",
    "plan": "#c9a7ff", "swarm": "#f0a86a", "implementer": "#e8c07a", "code-reviewer": "#6fd3d3",
}
FONT_DIR = Path("C:/Windows/Fonts")
OUT = Path(__file__).resolve().parent.parent / "docs" / "assets" / "demo.gif"


def S(v):
    return round(v * SCALE)


def load_font(name, size):
    try:
        return ImageFont.truetype(str(FONT_DIR / name), S(size))
    except OSError:
        return ImageFont.truetype("DejaVuSansMono.ttf", S(size))


PROMPT_FONT, PROMPT_BOLD = load_font("consola.ttf", 18), load_font("consolab.ttf", 18)
FONT, BOLD = load_font("consola.ttf", 16), load_font("consolab.ttf", 16)


@dataclass
class Node:
    box: tuple  # (x0, y0, x1, y1)
    color: str
    lines: list  # one list of (text, color, bold) segments per line
    active: bool = False
    bar: tuple | None = None  # (fraction, color): a progress bar along the bottom


@dataclass
class Edge:
    points: list
    color: str


# Layout. The graph runs top to bottom: plan, swarm, the implementers side by side, the checks, the reviewer.
CX = 430
PLAN_BOX = (280, 92, 580, 148)
SWARM_BOX = (280, 196, 580, 252)
WORKER_TOP, WORKER_BOTTOM, WORKER_HALF = 300, 392, 115
CHECKS_BOX = (250, 432, 610, 484)
REVIEW_BOX = (250, 516, 610, 572)


def worker_box(cx):
    return (cx - WORKER_HALF, WORKER_TOP, cx + WORKER_HALF, WORKER_BOTTOM)


def fan_edge(cx):
    return Edge([(CX, SWARM_BOX[3]), (CX, 276), (cx, 276), (cx, WORKER_TOP)], "implementer")


def join_edge(cx):
    return Edge([(cx, WORKER_BOTTOM), (cx, 412), (CX, 412), (CX, CHECKS_BOX[1])], "ok")


# A worker's status line and progress bar for each stage of its test-first loop.
RED = [("RED", "bad", True)]
GREEN = RED + [(" → ", "dim", False), ("GREEN", "ok", True)]
STAGES = [
    ([("working", "dim", False)], (0.08, "dim")),
    (RED, (1 / 3, "bad")),
    (GREEN, (2 / 3, "ok")),
    (GREEN + [("  PASS", "ok", True)], (1.0, "ok")),
]


def titled(name, note):
    return [(name, name, True), (f" · {note}", "dim", False)]


def worker(cx, unit, title, stage):
    status, bar = STAGES[stage]
    lines = [[("implementer", "implementer", True)], [(f"{unit} ", "implementer", True), (title, "fg", False)], status]
    return Node(worker_box(cx), "implementer", lines, active=stage < 3, bar=bar)


def draw_segments(draw, segments, cx, y, regular, bold):
    width = sum(draw.textlength(text, font=bold if b else regular) for text, _, b in segments)
    x = cx - width / 2
    for text, color, b in segments:
        font = bold if b else regular
        draw.text((x, y), text, font=font, fill=COLORS[color])
        x += draw.textlength(text, font=font)


def draw_node(draw, node):
    x0, y0, x1, y1 = node.box
    draw.rounded_rectangle((S(x0), S(y0), S(x1), S(y1)), radius=S(8), fill=NODE_BG,
                           outline=COLORS[node.color], width=S(2.5 if node.active else 1))
    for i, segments in enumerate(node.lines):
        draw_segments(draw, segments, S((x0 + x1) / 2), S(y0 + 9 + i * 22), FONT, BOLD)
    if node.bar:
        fraction, color = node.bar
        left, right, y = x0 + 14, x1 - 14, y1 - 10
        draw.rectangle((S(left), S(y), S(right), S(y + 3)), fill="#3a3d47")
        draw.rectangle((S(left), S(y), S(left + (right - left) * fraction), S(y + 3)), fill=COLORS[color])


def draw_edge(draw, edge):
    pts = [(S(x), S(y)) for x, y in edge.points]
    color = COLORS[edge.color]
    draw.line(pts, fill=color, width=S(1.5), joint="curve")
    (ax, ay), (bx, by) = pts[-2], pts[-1]
    dx, dy = (bx > ax) - (bx < ax), (by > ay) - (by < ay)
    size = S(6)
    # A triangle pointing along the last segment, with its tip on the end point.
    draw.polygon([(bx, by), (bx - dx * size - dy * size, by - dy * size - dx * size),
                  (bx - dx * size + dy * size, by - dy * size + dx * size)], fill=color)


class Scene:
    def __init__(self):
        self.prompt, self.cursor = [], True
        self.nodes, self.edges, self.footer = {}, {}, []

    def render(self):
        img = Image.new("RGB", (S(WIDTH), S(HEIGHT)), BG)
        draw = ImageDraw.Draw(img)
        for i, color in enumerate(("#ff5f57", "#febc2e", "#28c840")):
            left = S(PAD + i * 20)
            draw.ellipse((left, S(14), left + S(12), S(26)), fill=color)
        draw.text((S(WIDTH / 2), S(20)), "lean-coding-agent — feature workflow", font=PROMPT_FONT, fill=DIM, anchor="mm")
        x = S(PAD)
        for text, color, bold in self.prompt:
            font = PROMPT_BOLD if bold else PROMPT_FONT
            draw.text((x, S(50)), text, font=font, fill=COLORS[color])
            x += draw.textlength(text, font=font)
        if self.cursor:
            draw.rectangle((x + S(1), S(52), x + S(9), S(70)), fill=FG)
        for edge in self.edges.values():
            draw_edge(draw, edge)
        for node in self.nodes.values():
            draw_node(draw, node)
        x = S(PAD)
        for text, color, bold in self.footer:
            font = PROMPT_BOLD if bold else PROMPT_FONT
            draw.text((x, S(618)), text, font=font, fill=COLORS[color])
            x += draw.textlength(text, font=font)
        return img


WAVE = [(175, "U-1", "limiter store"), (CX, "U-2", "login middleware"), (685, "U-3", "429 response")]
# The tick at which each worker reaches RED, GREEN, and PASS, so they visibly finish at different times.
WAVE_TICKS = [(1, 3, 5), (2, 5, 7), (1, 2, 4)]
TICK_MS = 380


def build_frames():
    frames, durations = [], []
    scene = Scene()

    def emit(ms):
        frames.append(scene.render())
        durations.append(ms)

    def type_prompt(text, color, bold, pause):
        base = list(scene.prompt)
        for end in range(2, len(text) + 2, 2):
            scene.prompt = base + [(text[:end], color, bold)]
            emit(35)
        emit(pause)

    # The request.
    scene.prompt = [("> ", "user", True)]
    emit(300)
    type_prompt("/workflow-feature-development", "user", True, 150)
    type_prompt(" add rate limiting to POST /login", "fg", False, 500)
    scene.cursor = False

    # Plan and approval in the main session.
    scene.nodes["plan"] = Node(PLAN_BOX, "plan", [titled("plan", "main session"), [("drafting the plan", "dim", False)]], active=True)
    emit(800)
    scene.nodes["plan"].lines[1] = [("3 Work Units · ", "fg", False), ("Approve? ", "warn", True)]
    emit(500)
    scene.nodes["plan"].lines[1] = scene.nodes["plan"].lines[1] + [("yes", "user", False)]
    emit(600)
    scene.nodes["plan"].active = False
    scene.edges["approve"] = Edge([(CX, PLAN_BOX[3]), (CX, SWARM_BOX[1])], "plan")

    # Swarm fans out one implementer per unit in a single frame, then advances them on a shared clock.
    scene.nodes["swarm"] = Node(SWARM_BOX, "swarm", [titled("swarm", "main session"), [("wave 1 · 3 units in parallel", "fg", False)]], active=True)
    for cx, unit, title in WAVE:
        scene.edges[f"fan{cx}"] = fan_edge(cx)
        scene.nodes[f"w{cx}"] = worker(cx, unit, title, 0)
    emit(700)
    scene.nodes["swarm"].active = False
    for tick in range(1, max(t[-1] for t in WAVE_TICKS) + 1):
        for (cx, unit, title), unit_ticks in zip(WAVE, WAVE_TICKS):
            stage = sum(tick >= t for t in unit_ticks)
            scene.nodes[f"w{cx}"] = worker(cx, unit, title, stage)
            if stage == 3:
                scene.edges[f"join{cx}"] = join_edge(cx)
        emit(TICK_MS)
    emit(300)
    scene.nodes["checks"] = Node(CHECKS_BOX, "swarm", [[("swarm checks", "swarm", True)],
                                 [("√ ", "ok", False), ("own files only  ", "fg", False), ("√ ", "ok", False), ("broader checks", "fg", False)]])
    emit(900)

    # The reviewer checks the combined diff against the plan.
    scene.edges["review"] = Edge([(CX, CHECKS_BOX[3]), (CX, REVIEW_BOX[1])], "dim")
    scene.nodes["review"] = Node(REVIEW_BOX, "code-reviewer", [titled("code-reviewer", "diff against plan"), [("reviewing", "dim", False)]], active=True)
    emit(900)
    scene.nodes["review"].lines[1] = [("PASS", "ok", True)]
    scene.nodes["review"].active = False
    emit(700)
    scene.footer = [("√ Done. ", "ok", True), ("Plan and review in .agents/; changes staged, not committed", "fg", False)]
    emit(6000)
    return frames, durations


def main():
    frames, durations = build_frames()
    palette_src = frames[-1].quantize(colors=128)
    quantized = [f.quantize(palette=palette_src, dither=Image.Dither.NONE) for f in frames]
    quantized[0].save(OUT, save_all=True, append_images=quantized[1:], duration=durations, loop=0, optimize=True)
    print(f"{OUT} ({len(frames)} frames, {sum(durations) / 1000:.1f}s, {OUT.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
