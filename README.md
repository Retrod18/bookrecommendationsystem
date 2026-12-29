# Bookwise

A book recommender. Enter a title you like, or pick genres, and it returns the five best-rated matches from 247 books.

**Live site and dashboard: https://retrod18.github.io/bookrecommendationsystem/**

[![Bookwise website](docs/hero.jpg)](https://retrod18.github.io/bookrecommendationsystem/)

## Run locally

```sh
git clone https://github.com/Retrod18/bookrecommendationsystem.git
cd bookrecommendationsystem
pip install -r requirements.txt
streamlit run app.py
```

## How it works

1. Find the first title that contains every word you typed.
2. Take that book's genres.
3. Return the five highest-rated books that share one of them.

It matches on genre and rating only. It does not read the summaries.

## Files

| File | What it does |
| --- | --- |
| `recommender.py` | Search and ranking with pandas |
| `app.py` | Streamlit app |
| `docs/` | The live website, with the same logic in JavaScript |
