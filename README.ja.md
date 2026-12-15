# DrugX

**[简体中文 README](README.md)** · **日本語**

DrugX は、日本の先発医薬品と中国大陸の先発医薬品・参比製剤を探せる参考資料です。ウェブ版で医薬品名を検索するか、下の表から分類を選べます。中国大陸の分類名をクリックすると GitHub 上の一覧（中国語）が開きます。

本プロジェクトの開発には **DeepSeek Harness（DeepSeek-V4.1-Flash-1214）と Codex（GPT-6.3 Astra）** を使用しています。

[トップページ](https://01ngvi-qingyi.github.io/DrugX/)は、ブラウザーの優先言語が日本語なら日本版、それ以外なら中国大陸版を表示します。右上から手動で切り替えられます。

## 薬効別に見る

| 日本（4,214 品目） | 中国大陸（1,408 規格） |
| --- | --- |
| [日本の一覧を検索](https://01ngvi-qingyi.github.io/DrugX/japan.html) | [中国大陸の一覧を検索（中国語）](https://01ngvi-qingyi.github.io/DrugX/?region=cn) |
| [心臓・血圧・脂質](https://01ngvi-qingyi.github.io/DrugX/japan.html?class=cardio) · 466 | [心臓・血圧・脂質・血栓](catalog/01.md) · 239 · [ウェブ](https://01ngvi-qingyi.github.io/DrugX/?category=01) |
| [糖尿病・ホルモン・代謝](https://01ngvi-qingyi.github.io/DrugX/japan.html?class=metabolic) · 665 | [糖尿病・ホルモン・代謝](catalog/02.md) · 125 · [ウェブ](https://01ngvi-qingyi.github.io/DrugX/?category=02) |
| [感染症・寄生虫](https://01ngvi-qingyi.github.io/DrugX/japan.html?class=infection) · 354 | [感染症・寄生虫](catalog/03.md) · 169 · [ウェブ](https://01ngvi-qingyi.github.io/DrugX/?category=03) |
| [がん治療](https://01ngvi-qingyi.github.io/DrugX/japan.html?class=oncology) · 416 | [がん治療](catalog/04.md) · 92 · [ウェブ](https://01ngvi-qingyi.github.io/DrugX/?category=04) |
| [アレルギー](https://01ngvi-qingyi.github.io/DrugX/japan.html?class=allergy) · 112 | [アレルギー・免疫・移植](catalog/05.md) · 40 · [ウェブ](https://01ngvi-qingyi.github.io/DrugX/?category=05) |
| [呼吸器](https://01ngvi-qingyi.github.io/DrugX/japan.html?class=respiratory) · 151 | [呼吸器](catalog/06.md) · 67 · [ウェブ](https://01ngvi-qingyi.github.io/DrugX/?category=06) |
| [脳・神経・こころ](https://01ngvi-qingyi.github.io/DrugX/japan.html?class=neuro) · 505 | [神経・こころ・睡眠](catalog/07.md) · 141 · [ウェブ](https://01ngvi-qingyi.github.io/DrugX/?category=07) |
| [痛み・麻酔・筋弛緩](https://01ngvi-qingyi.github.io/DrugX/japan.html?class=pain) · 176 | [痛み・麻酔](catalog/08.md) · 36 · [ウェブ](https://01ngvi-qingyi.github.io/DrugX/?category=08) |
| [胃腸・肝臓](https://01ngvi-qingyi.github.io/DrugX/japan.html?class=digestive) · 148 | [胃腸・栄養・口腔](catalog/09.md) · 54 · [ウェブ](https://01ngvi-qingyi.github.io/DrugX/?category=09) |
| [血液・血栓・体液](https://01ngvi-qingyi.github.io/DrugX/japan.html?class=blood) · 246 | [貧血・止血・輸液](catalog/10.md) · 12 · [ウェブ](https://01ngvi-qingyi.github.io/DrugX/?category=10) |
| [腎臓・透析](https://01ngvi-qingyi.github.io/DrugX/japan.html?class=renal) · 172 | [泌尿器・生殖・産科](catalog/11.md) · 37 · [ウェブ](https://01ngvi-qingyi.github.io/DrugX/?category=11) |
| [泌尿器・婦人科](https://01ngvi-qingyi.github.io/DrugX/japan.html?class=reproduction) · 62 | [骨・関節・筋肉](catalog/12.md) · 19 · [ウェブ](https://01ngvi-qingyi.github.io/DrugX/?category=12) |
| [皮膚](https://01ngvi-qingyi.github.io/DrugX/japan.html?class=skin) · 193 | [皮膚](catalog/13.md) · 6 · [ウェブ](https://01ngvi-qingyi.github.io/DrugX/?category=13) |
| [目・耳鼻科](https://01ngvi-qingyi.github.io/DrugX/japan.html?class=sensory) · 136 | [目・耳](catalog/14.md) · 27 · [ウェブ](https://01ngvi-qingyi.github.io/DrugX/?category=14) |
| [栄養・ビタミン](https://01ngvi-qingyi.github.io/DrugX/japan.html?class=nutrition) · 127 | [検査・造影・解毒](catalog/15.md) · 36 · [ウェブ](https://01ngvi-qingyi.github.io/DrugX/?category=15) |
| [検査・造影・解毒・放射性医薬品](https://01ngvi-qingyi.github.io/DrugX/japan.html?class=diagnostics) · 198 | [複数用途・主分類未設定](catalog/98.md) · 30 · [ウェブ](https://01ngvi-qingyi.github.io/DrugX/?category=98) |
| [ワクチン・その他の生物学的製剤](https://01ngvi-qingyi.github.io/DrugX/japan.html?class=biologics) · 45 | [用途未確認](catalog/99.md) · 278 · [ウェブ](https://01ngvi-qingyi.github.io/DrugX/?category=99) |
| [歯科・口腔](https://01ngvi-qingyi.github.io/DrugX/japan.html?class=oral) · 6 |  |
| [その他](https://01ngvi-qingyi.github.io/DrugX/japan.html?class=other) · 36 |  |

左右は独立した一覧です。同じ行にある分類や医薬品が対応するわけではありません。日本は[厚生労働省の薬価基準収載品目リスト](https://www.mhlw.go.jp/topics/2026/04/tp20260401-01.html)の「先発品」の**品目数**、中国大陸は**規格レコード数**です。

## データと注意事項

- 日本：[厚生労働省 薬価基準収載品目リスト](https://www.mhlw.go.jp/topics/2026/04/tp20260401-01.html) · [PMDA 添付文書検索](https://www.pmda.go.jp/PmdaSearch/iyakuSearch/) · [日本医薬品一般的名称（JAN）データベース](https://jpdb.nihs.go.jp/jan/)
- 中国大陸：[国家薬品監督管理局 データ検索](https://datasearch.nmpa.gov.cn/datasearch/search-help.html) · [WHO 協力センター ATC/DDD 索引](https://atcddd.fhi.no/atc_ddd_index/)。公開資料の過去の記録をもとに、規制当局の公表資料と照合しています。

分類は検索用の目安であり、承認された効能・効果や、両地域での代替可能性を示すものではありません。診療・服用・購入の助言は行いません。

メンテナー：**01NGVI-QINGYI**。コードには [MIT ライセンス](LICENSE)を適用しています。医薬品データについては[データの説明](DATA.md#日本のデータ)をご覧ください。
