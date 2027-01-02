# NIH ChestX-ray14 at 320 px (a public repackaging of the NIH release), its official lists, and the published starting networks.
cd "$(dirname "$0")"; H=https://huggingface.co/datasets
for s in test validation; do for i in 00 01 02 03 04 05 06 07 08 09 10 11; do curl -sL -C - --retry 5 -o $s-$i.parquet "$H/arudaev/chest-xray-14-320/resolve/main/data/$s-000$i-of-00012.parquet"; done; done
for i in 02 04 06 08 10; do curl -sL -C - --retry 5 -o train-$i.parquet "$H/arudaev/chest-xray-14-320/resolve/main/data/train-000$i-of-00012.parquet"; done
for f in BBox_List_2017.csv Data_Entry_2017_v2020.csv test_list.txt; do curl -sL -o $f "$H/alkzar90/NIH-Chest-X-ray-dataset/resolve/main/data/$f"; done
for w in chex mimic_ch pc; do curl -sL -o $w.pt "https://github.com/mlmed/torchxrayvision/releases/download/v1/$w-densenet121-d121-tw-lr001-rot45-tr15-sc15-seed0-best.pt"; done
