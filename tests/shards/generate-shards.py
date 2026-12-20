#!/usr/bin/env python3
"""Sinh 8 shard cho suite-day-du.yml tu durations-v308.json.

Quy tac:
- 601 file test_*.js o goc cay nhap; LOAI test_pronounce_v5.js (local-only:
  import Edge Function tu cay cu english-web-standalone, khong co trong repo).
- 10 file canvas (CANVAS_FILES cua run_suite_v308.sh) DON VAO SHARD 8 —
  chi shard 8 cai canvas (+ apt libs), cac shard khac chi cai jsdom.
- Con lai: greedy theo thoi luong do that (file lau nhat truoc, gan vao shard
  nhe nhat hien tai) de can bang thoi gian chay.
- Shard thu: shard-trial.txt (3 file 0 FAIL o run2) + shard-trial-parity.txt
  (test_v273_tc_write.js — __dirname, FAIL 9 o local, ky vong parity).
- Chay lai sau khi khung test doi sang JSON (Linh 06:51 20/12) vi thoi luong
  thay doi lon: python3 generate-shards.py
"""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
DRAFT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
CANVAS_FILES = ["test_chang10_bark.js", "test_chang10_games_fix.js",
                "test_games_polish_v105c.js", "test_games_polish_v105e.js",
                "test_games_polish_v105f.js", "test_ui_v110.js",
                "test_v112b_bark.js", "test_sync_f_games.js",
                "test_v117_giai_do.js", "test_v117b_giai_do_syn.js"]
EXCLUDE = {"test_pronounce_v5.js"}  # local-only, xem SUITE_ACTIONS.md
N_SHARDS = 8
TRIAL = ["test_2b_mo_rong.js", "test_5_tru.js", "test_v216_stroke_labels.js"]
TRIAL_PARITY = ["test_v273_tc_write.js"]


def main():
    with open(os.path.join(HERE, "durations-v308.json")) as f:
        dur = json.load(f)["files"]
    all_files = sorted(f for f in os.listdir(DRAFT)
                       if f.startswith("test_") and f.endswith(".js"))
    missing = [f for f in all_files if f not in dur]
    assert not missing, "thieu thoi luong: %s" % missing
    run_files = [f for f in all_files if f not in EXCLUDE]
    assert all(f in run_files for f in CANVAS_FILES), "thieu file canvas"
    shards = {i: [] for i in range(1, N_SHARDS + 1)}
    totals = {i: 0.0 for i in range(1, N_SHARDS + 1)}
    for f in CANVAS_FILES:
        shards[8].append(f)
        totals[8] += dur[f]
    rest = sorted((f for f in run_files if f not in CANVAS_FILES),
                  key=lambda f: -dur[f])
    for f in rest:
        target = min(range(1, N_SHARDS + 1), key=lambda i: totals[i])
        shards[target].append(f)
        totals[target] += dur[f]
    for i in range(1, N_SHARDS + 1):
        with open(os.path.join(HERE, "shard-%d.txt" % i), "w") as f:
            f.write("\n".join(sorted(shards[i])) + "\n")
        print("shard %d: %3d file, uoc %6.1f phut (+ overhead cai dat ~4 phut)"
              % (i, len(shards[i]), totals[i] / 60))
    print("tong: %d file chay, %d file loai (local-only: %s)"
          % (len(run_files), len(EXCLUDE), ", ".join(sorted(EXCLUDE))))
    print("tong thoi luong uoc: %.1f phut" % (sum(totals.values()) / 60))
    with open(os.path.join(HERE, "shard-trial.txt"), "w") as f:
        f.write("\n".join(TRIAL) + "\n")
    with open(os.path.join(HERE, "shard-trial-parity.txt"), "w") as f:
        f.write("\n".join(TRIAL_PARITY) + "\n")
    print("shard-trial: %s" % TRIAL)
    print("shard-trial-parity: %s" % TRIAL_PARITY)


if __name__ == "__main__":
    main()
