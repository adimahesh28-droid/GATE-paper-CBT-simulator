# GATE CSE scoring audit

The 20 imported papers contain 1,300 questions. Each stored entry was checked for a matching question number and answer in the published tables, including alternate answers, ranges and marks where listed. Archived copies are used for several years. This verifies agreement with the cited keys, without independently solving every question.

Run `node audit.cjs` in the project folder to compare against the frozen snapshot in tools/verified.csv and test individual answers and totals. The snapshot records the checked application data and is intended for regression testing. The tests also check that each image exists. Run `node test.cjs` for the browser workflow.

## Published sources

| Paper ID | Paper | MCQ | MSQ | NAT | Source |
|---|---|---:|---:|---:|---|
| 0 | 2019 | 41 | 0 | 24 | [Key](https://gatenotes.in/GATE-Paper/GATE-Paper-2019/Answer-Key/GATE-2019-Final-Answer-Key-Computer-Science-Information-Technology.pdf) |
| 1 | 2026 Afternoon | 35 | 11 | 19 | [Key](https://gate2026.iitg.ac.in/doc/download/2026/Keys/CS2_Keys.pdf) |
| 2 | 2024 Set 1 | 29 | 20 | 16 | [Key](https://gate2026.iitg.ac.in/doc/download/2024/CS1FinalAnswerKey.pdf) |
| 3 | 2024 Set 2 | 32 | 18 | 15 | [Key](https://gate2026.iitg.ac.in/doc/download/2024/CS2FinalAnswerKey.pdf) |
| 4 | 2022 | 32 | 15 | 18 | [Key](https://gate2026.iitg.ac.in/doc/download/Answer_keys2022/cs_2022.pdf) |
| 5 | 2023 | 34 | 15 | 16 | [Key](https://gate2026.iitg.ac.in/doc/download/Answer_keys2023/CS_ANS_GATE2023.pdf) |
| 6 | 2025 Set 1 | 30 | 13 | 22 | [Key](https://gate2026.iitg.ac.in/doc/download/2025_Key/CS1_Keys.pdf) |
| 7 | 2025 Set 2 | 32 | 18 | 15 | [Key](https://gate2026.iitg.ac.in/doc/download/2025_Key/CS2_Keys.pdf) |
| 8 | 2014 Set 1 | 40 | 0 | 25 | [Key](https://cdn1.byjus.com/wp-content/uploads/2021/08/GATE-Computer-Science-Engineering-Session-1-Previous-Year-Paper-Answer-keys-2014.pdf) |
| 9 | 2014 Set 2 | 42 | 0 | 23 | [Key](https://cdn1.byjus.com/wp-content/uploads/2021/08/GATE-Computer-Science-Engineering-Session-2-Previous-Year-Paper-Answer-keys-2014.pdf) |
| 10 | 2014 Set 3 | 47 | 0 | 18 | [Key](https://cdn1.byjus.com/wp-content/uploads/2021/08/GATE-Computer-Science-Engineering-session-3_-Previous_-Year_-paper_-Answer-keys-2014.pdf) |
| 11 | 2015 Set 1 | 45 | 0 | 20 | [Key](https://media.geeksforgeeks.org/wp-content/cdn-uploads/20230821172543/GATE-2015-CS.pdf) |
| 12 | 2015 Set 2 | 43 | 0 | 22 | [Key](https://media.geeksforgeeks.org/wp-content/cdn-uploads/20230821172543/GATE-2015-CS.pdf) |
| 13 | 2015 Set 3 | 45 | 0 | 20 | [Key](https://media.geeksforgeeks.org/wp-content/cdn-uploads/20230821172543/GATE-2015-CS.pdf) |
| 14 | 2016 Set 1 | 39 | 0 | 26 | [Key](https://cdn1.byjus.com/wp-content/uploads/2021/06/GATE-Computer-Science-Set-1-Previous-year-paper-2016-Answer-keys.pdf) |
| 15 | 2016 Set 2 | 38 | 0 | 27 | [Key](https://cdn1.byjus.com/wp-content/uploads/2021/06/GATE-Computer-Science-Set-2-Previous-year-paper-2016-Answer-keys.pdf) |
| 16 | 2017 Set 1 | 45 | 0 | 20 | [Key](https://media.geeksforgeeks.org/wp-content/cdn-uploads/20211005205110/GATE2017-Set-1.pdf) |
| 17 | 2018 | 41 | 0 | 24 | [Key](https://cdn1.byjus.com/wp-content/uploads/2021/06/GATE-Computer-Science-previous-year-paper-2018-Answer-keys.pdf) |
| 18 | 2021 Set 1 | 34 | 13 | 18 | [Key](https://cdn1.byjus.com/wp-content/uploads/2021/07/GATE-Computer-Science-and-Information-Technology-Paper-1-2021-Answer-Key.pdf) |
| 19 | 2021 Set 2 | 34 | 13 | 18 | [Key](https://cdn1.byjus.com/wp-content/uploads/2021/07/GATE-Computer-Science-and-Information-Technology-Paper-2-2021-Answer-Key.pdf) |

## 2015 cross-check

All three sets use a one-to-one mapping. The CSV index runs from 1 to 65, with indices 11 to 65 corresponding to CS 1 to 55. The source_number column identifies the published key row. The table below shows the answer used by the simulator.

### 2015 Set 1

[Secondary question listing](https://www.knowledgegate.ai/papers/gate-cse/g2015-cs-set1)

| Simulator | Published number | Answer |
|---|---:|---|
| GA 1 | 1 | A |
| GA 2 | 2 | C |
| GA 3 | 5 | A |
| GA 4 | 4 | A |
| GA 5 | 3 | B |
| GA 6 | 10 | C |
| GA 7 | 6 | C |
| GA 8 | 7 | A |
| GA 9 | 8 | 32 |
| GA 10 | 9 | D |
| CS 1 | 16 | C |
| CS 2 | 14 | B |
| CS 3 | 28 | D |
| CS 4 | 12 | C |
| CS 5 | 11 | A |
| CS 6 | 13 | C |
| CS 7 | 31 | D |
| CS 8 | 22 | A |
| CS 9 | 30 | 3 |
| CS 10 | 17 | A |
| CS 11 | 34 | -5 |
| CS 12 | 29 | 4 |
| CS 13 | 18 | C |
| CS 14 | 19 | C |
| CS 15 | 25 | C |
| CS 16 | 20 | C |
| CS 17 | 27 | A |
| CS 18 | 33 | 5 |
| CS 19 | 23 | B |
| CS 20 | 21 | D |
| CS 21 | 24 | C |
| CS 22 | 26 | B |
| CS 23 | 35 | B |
| CS 24 | 32 | C |
| CS 25 | 15 | A |
| CS 26 | 41 | 0.99 |
| CS 27 | 61 | 2 |
| CS 28 | 40 | A |
| CS 29 | 39 | 0.40 to 0.46 |
| CS 30 | 56 | 10 |
| CS 31 | 64 | D |
| CS 32 | 37 | B |
| CS 33 | 65 | B |
| CS 34 | 42 | D |
| CS 35 | 62 | A |
| CS 36 | 59 | D |
| CS 37 | 50 | B |
| CS 38 | 55 | 3.2 |
| CS 39 | 43 | B |
| CS 40 | 60 | A |
| CS 41 | 48 | 4 |
| CS 42 | 38 | 5 |
| CS 43 | 63 | 69 |
| CS 44 | 58 | -1 |
| CS 45 | 51 | D |
| CS 46 | 52 | 12 |
| CS 47 | 57 | A |
| CS 48 | 54 | 14020 |
| CS 49 | 45 | A |
| CS 50 | 46 | C |
| CS 51 | 53 | A |
| CS 52 | 49 | 1 |
| CS 53 | 36 | 160 |
| CS 54 | 44 | 24 |
| CS 55 | 47 | 8 |

### 2015 Set 2

[Secondary question listing](https://www.knowledgegate.ai/papers/gate-cse/g2015-cs-set2)

| Simulator | Published number | Answer |
|---|---:|---|
| GA 1 | 1 | C |
| GA 2 | 2 | C |
| GA 3 | 5 | C |
| GA 4 | 3 | D |
| GA 5 | 4 | C |
| GA 6 | 9 | B |
| GA 7 | 10 | A |
| GA 8 | 7 | B |
| GA 9 | 8 | 8 |
| GA 10 | 6 | A |
| CS 1 | 31 | B |
| CS 2 | 26 | A |
| CS 3 | 11 | C |
| CS 4 | 25 | C |
| CS 5 | 15 | 6 |
| CS 6 | 32 | 5 |
| CS 7 | 17 | 3 |
| CS 8 | 34 | 12 |
| CS 9 | 14 | 36 |
| CS 10 | 23 | 19 |
| CS 11 | 24 | 51 |
| CS 12 | 29 | A |
| CS 13 | 35 | A |
| CS 14 | 28 | C |
| CS 15 | 21 | D |
| CS 16 | 13 | D |
| CS 17 | 22 | A |
| CS 18 | 12 | 2048 |
| CS 19 | 27 | C |
| CS 20 | 33 | B |
| CS 21 | 20 | D |
| CS 22 | 16 | D |
| CS 23 | 30 | D |
| CS 24 | 18 | 14 |
| CS 25 | 19 | 22 |
| CS 26 | 56 | C |
| CS 27 | 57 | 0 |
| CS 28 | 61 | D |
| CS 29 | 44 | B |
| CS 30 | 41 | A |
| CS 31 | 48 | 5 |
| CS 32 | 40 | C |
| CS 33 | 50 | B |
| CS 34 | 38 | C |
| CS 35 | 60 | C |
| CS 36 | 47 | C |
| CS 37 | 55 | 1 |
| CS 38 | 52 | 15 |
| CS 39 | 51 | C |
| CS 40 | 58 | 36 |
| CS 41 | 36 | A |
| CS 42 | 54 | D |
| CS 43 | 64 | C |
| CS 44 | 53 | 13 |
| CS 45 | 49 | A |
| CS 46 | 39 | A |
| CS 47 | 43 | 36 |
| CS 48 | 65 | 19.2 |
| CS 49 | 42 | 6.1 to 6.2 |
| CS 50 | 62 | B |
| CS 51 | 46 | A |
| CS 52 | 37 | C |
| CS 53 | 45 | 3 |
| CS 54 | 59 | 0.95 |
| CS 55 | 63 | C |

### 2015 Set 3

[Secondary question listing](https://www.knowledgegate.ai/papers/gate-cse/g2015-cs-set3)

| Simulator | Published number | Answer |
|---|---:|---|
| GA 1 | 4 | B |
| GA 2 | 3 | C |
| GA 3 | 1 | B |
| GA 4 | 2 | B |
| GA 5 | 5 | C |
| GA 6 | 6 | A |
| GA 7 | 10 | B |
| GA 8 | 9 | B |
| GA 9 | 7 | B |
| GA 10 | 8 | 2006 |
| CS 1 | 14 | D |
| CS 2 | 16 | B |
| CS 3 | 29 | A |
| CS 4 | 20 | C |
| CS 5 | 25 | 15 |
| CS 6 | 35 | D |
| CS 7 | 11 | C |
| CS 8 | 18 | B |
| CS 9 | 24 | C |
| CS 10 | 31 | A |
| CS 11 | 33 | 28 |
| CS 12 | 28 | C |
| CS 13 | 27 | B |
| CS 14 | 34 | A |
| CS 15 | 23 | B |
| CS 16 | 15 | C |
| CS 17 | 22 | 80 |
| CS 18 | 32 | B |
| CS 19 | 30 | D |
| CS 20 | 13 | C |
| CS 21 | 17 | 612 to 613 |
| CS 22 | 19 | A |
| CS 23 | 12 | D |
| CS 24 | 26 | A |
| CS 25 | 21 | 199 |
| CS 26 | 42 | 230 |
| CS 27 | 37 | B |
| CS 28 | 47 | 8 |
| CS 29 | 51 | B |
| CS 30 | 50 | C |
| CS 31 | 65 | D |
| CS 32 | 44 | B |
| CS 33 | 52 | C |
| CS 34 | 57 | C |
| CS 35 | 59 | 5 |
| CS 36 | 56 | 1575 |
| CS 37 | 61 | 0.75 |
| CS 38 | 46 | 158 |
| CS 39 | 38 | B |
| CS 40 | 55 | 995 |
| CS 41 | 60 | C |
| CS 42 | 64 | D |
| CS 43 | 62 | 3 |
| CS 44 | 40 | A |
| CS 45 | 54 | A |
| CS 46 | 39 | 50 |
| CS 47 | 49 | B |
| CS 48 | 53 | 10 |
| CS 49 | 63 | 0 |
| CS 50 | 36 | 308 to 310 |
| CS 51 | 48 | 3 |
| CS 52 | 45 | D |
| CS 53 | 41 | C |
| CS 54 | 43 | 140 |
| CS 55 | 58 | A |

Set 1 CS 29 accepts 0.40 through 0.46, including the worked value 0.4404. Set 2 CS 39 and CS 48 follow published entries 51 and 65, C and 19.2 respectively. The secondary listing gives D and 12. See the [ripple-carry discussion](https://gateoverflow.in/8250/gate-cse-2015-set-2-question-48). These two cases are flagged in the question review.

## Marking

The maximum is 15 GA plus 85 CS. The engine sums integer thirds before rounding for display. MSQs require an exact set. NAT endpoints are inclusive, and separate ranges stay separate. The 2023 GA question 2 receives one mark even when blank. Scores are practice raw marks. No normalization or rank conversion is applied.
