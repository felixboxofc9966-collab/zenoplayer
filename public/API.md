# Felix Movies API
### Public API • Developer Reference

Build your **Telegram bots, websites, Android apps and backend projects** with the Felix Movies JSON API.

> **Base URL**
> `https://zenoplayer-theta.vercel.app/api/public/mb`
>
> **Method:** GET  ·  **Format:** JSON  ·  **API key:** Not required

---

## Quick Start

**1. Make your first request**

```bash
curl -s "https://zenoplayer-theta.vercel.app/api/public/mb/home"
```

**2. JavaScript / Website**

```javascript
const API = "https://zenoplayer-theta.vercel.app/api/public/mb";

async function getHome() {
  const response = await fetch(API + "/home");
  if (!response.ok) throw new Error("HTTP " + response.status);
  return await response.json();
}

const data = await getHome();
console.log(data.sections);
```

**3. Python / Telegram Bot**

```python
import requests

API = "https://zenoplayer-theta.vercel.app/api/public/mb"

def get_home():
    response = requests.get(API + "/home", timeout=20)
    response.raise_for_status()
    return response.json()

data = get_home()
print(data["sections"])
```

---

## Endpoint Directory

### Root & Home

| Method | Endpoint | Description |
|:--|:--|:--|
| GET | `/` | Service status |
| GET | `/home` | Complete home feed |
| GET | `/home/sections` | Home section names and counts |
| GET | `/home/banner` | Featured banners |
| GET | `/home/trending` | Trending titles |
| GET | `/home/hot` | Hot titles |
| GET | `/home/cinema` | Cinema collection |
| GET | `/home/section/{name}` | One home section |

### Movies

| Method | Endpoint | Description |
|:--|:--|:--|
| GET | `/tab/movie` | Movie tab feed |
| GET | `/movies` | Movie collections |
| GET | `/movies/sections` | Movie section names |
| GET | `/movies/section/{name}` | One movie section |

### TV Series

| Method | Endpoint | Description |
|:--|:--|:--|
| GET | `/tv-series` | TV collections |
| GET | `/tv-series/sections` | TV section names |
| GET | `/tv-series/section/{name}` | One TV section |

### Animation & Anime

| Method | Endpoint | Description |
|:--|:--|:--|
| GET | `/animation` | Animation collections |
| GET | `/animation/sections` | Animation section names |
| GET | `/animation/section/{name}` | One animation section |
| GET | `/anime` | Anime collection |
| GET | `/curated-anime` | Curated anime collections |

### Rankings

| Method | Endpoint | Description |
|:--|:--|:--|
| GET | `/ranking` | Ranking feed |
| GET | `/ranking/sections` | Ranking section names |
| GET | `/ranking/section/{name}` | One ranking section |

### Search & Title Details

| Method | Endpoint | Description |
|:--|:--|:--|
| GET | `/search?q={query}` | Search titles |
| GET | `/search/suggest?q={query}` | Search suggestions |
| GET | `/detail/{slug}` | Full title metadata |
| GET | `/episodes/{slug}` | Seasons, episodes and media links |

---

# 📖 Endpoint Examples

> Examples below show the response structure returned by the live API when checked. Catalogue items, counts and optional fields can change. Long arrays are shortened to one item for readability.

## 1. Service Status

**GET** `/`

```bash
curl "https://zenoplayer-theta.vercel.app/api/public/mb/"
```

**Example response**

```json
{
  "ok": true,
  "service": "Felix Movies API",
  "message": "Felix Movies public API is operational."
}
```

## 2. Home Feed

**GET** `/home`

Returns the home page sections and their titles.

```bash
curl "https://zenoplayer-theta.vercel.app/api/public/mb/home"
```

**Example response**

```json
{
  "total_sections": 14,
  "sections": [
    {
      "section": "Banner",
      "count": 12,
      "movies": [
        {
          "name": "Fool Night",
          "poster_url": "https://example.com/poster.webp",
          "url": "https://zenoplayer-theta.vercel.app/api/public/mb/detail/fool-night-hindi-K5BW6z1cy22",
          "badge": "Hindi",
          "slug": "fool-night-hindi-K5BW6z1cy22"
        }
      ],
      "more_url": null
    }
  ]
}
```

## 3. Home Sections

**GET** `/home/sections`

```bash
curl "https://zenoplayer-theta.vercel.app/api/public/mb/home/sections"
```

**Example response**

```json
{
  "total": 14,
  "sections": [
    {
      "name": "Banner",
      "count": 12,
      "more_url": null
    }
  ]
}
```

## 4. Home Banner

**GET** `/home/banner`

```bash
curl "https://zenoplayer-theta.vercel.app/api/public/mb/home/banner"
```

**Example response**

```json
{
  "count": 12,
  "featured": [
    {
      "name": "Fool Night",
      "poster_url": "https://example.com/banner.webp",
      "url": "https://zenoplayer-theta.vercel.app/api/public/mb/detail/fool-night-hindi-K5BW6z1cy22",
      "badge": "Hindi",
      "slug": "fool-night-hindi-K5BW6z1cy22"
    }
  ]
}
```

## 5. Trending Titles

**GET** `/home/trending`

```bash
curl "https://zenoplayer-theta.vercel.app/api/public/mb/home/trending"
```

**Example response**

```json
{
  "section": "Trending Now",
  "count": 16,
  "movies": [
    {
      "name": "Street Fighter",
      "poster_url": "https://example.com/poster.jpg",
      "url": "https://zenoplayer-theta.vercel.app/api/public/mb/detail/street-fighter-2DhSc6ZNzf1",
      "slug": "street-fighter-2DhSc6ZNzf1",
      "badge": null,
      "year": "2026-10-16"
    }
  ],
  "more_url": null
}
```

## 6. Hot Titles

**GET** `/home/hot`

```bash
curl "https://zenoplayer-theta.vercel.app/api/public/mb/home/hot"
```

**Example response**

```json
{
  "section": "Hot Short TV",
  "count": 8,
  "movies": [
    {
      "name": "Raj Tilak",
      "poster_url": "https://example.com/poster.jpg",
      "url": "https://zenoplayer-theta.vercel.app/api/public/mb/detail/raj-tilak-SVN8FpCXC98",
      "slug": "raj-tilak-SVN8FpCXC98",
      "badge": null,
      "year": "2024-01-01"
    }
  ],
  "more_url": null
}
```

## 7. Cinema

**GET** `/home/cinema`

```bash
curl "https://zenoplayer-theta.vercel.app/api/public/mb/home/cinema"
```

**Example response**

```json
{
  "section": "Cinema",
  "count": 14,
  "movies": [
    {
      "name": "OM Chapter 1: Udhiram - The Blood Wood [Hindi][CAM]",
      "poster_url": "https://example.com/poster.jpg",
      "url": "https://zenoplayer-theta.vercel.app/api/public/mb/detail/om-chapter-1-udhiram-the-blood-wood-hindi-cam-A6Ogm9H3IQ4",
      "slug": "om-chapter-1-udhiram-the-blood-wood-hindi-cam-A6Ogm9H3IQ4",
      "badge": "Hindi",
      "year": "2026-10-16"
    }
  ],
  "more_url": null
}
```

## 8. Home Section by Name

**GET** `/home/section/{name}`

Use the exact section name from `/home/sections`. URL-encode spaces and special characters.

```bash
curl "https://zenoplayer-theta.vercel.app/api/public/mb/home/section/%F0%9F%94%A5Trending%20Now"
```

**Example response**

```json
{
  "results": [
    {
      "section": "Trending Now",
      "count": 16,
      "movies": [
        {
          "name": "Street Fighter",
          "slug": "street-fighter-2DhSc6ZNzf1",
          "url": "https://zenoplayer-theta.vercel.app/api/public/mb/detail/street-fighter-2DhSc6ZNzf1",
          "badge": null,
          "year": "2026-10-16"
        }
      ],
      "more_url": null
    }
  ]
}
```

## 9. Movie Tab

**GET** `/tab/movie`

```bash
curl "https://zenoplayer-theta.vercel.app/api/public/mb/tab/movie"
```

**Example response**

```json
{
  "sections": [
    {
      "section": "Banner",
      "count": 7,
      "movies": [
        {
          "name": "OM Chapter-1 Udhiram: The Blood Wood",
          "poster_url": "https://example.com/poster.jpg",
          "url": "https://zenoplayer-theta.vercel.app/api/public/mb/detail/om-chapter-1-udhiram-the-blood-wood-hindi-cam-A6Ogm9H3IQ4",
          "badge": "Hindi",
          "slug": "om-chapter-1-udhiram-the-blood-wood-hindi-cam-A6Ogm9H3IQ4"
        }
      ],
      "more_url": null
    }
  ]
}
```

## 10. Movies

**GET** `/movies`

```bash
curl "https://zenoplayer-theta.vercel.app/api/public/mb/movies"
```

**Example response**

```json
{
  "total_sections": 4,
  "sections": [
    {
      "section": " Hottest Movies",
      "count": 44,
      "more_url": null,
      "movies": [
        {
          "name": "OM Chapter 1: Udhiram - The Blood Wood [Hindi][CAM]",
          "slug": "om-chapter-1-udhiram-the-blood-wood-hindi-cam-A6Ogm9H3IQ4",
          "poster_url": "https://example.com/poster.jpg",
          "url": "https://zenoplayer-theta.vercel.app/api/public/mb/detail/om-chapter-1-udhiram-the-blood-wood-hindi-cam-A6Ogm9H3IQ4",
          "badge": "Hindi",
          "rating": "6.1",
          "year": "2026-10-16"
        }
      ]
    }
  ]
}
```

## 11. Movie Sections

**GET** `/movies/sections`

```bash
curl "https://zenoplayer-theta.vercel.app/api/public/mb/movies/sections"
```

**Example response**

```json
{
  "total": 4,
  "sections": [
    {
      "name": " Hottest Movies",
      "count": 44,
      "more_url": null
    }
  ]
}
```

## 12. Movie Section

**GET** `/movies/section/{name}`

```bash
curl "https://zenoplayer-theta.vercel.app/api/public/mb/movies/section/%F0%9F%94%A5%20Hottest%20Movies"
```

**Example response**

```json
{
  "results": [
    {
      "section": " Hottest Movies",
      "more_url": null,
      "count": 44,
      "movies": [
        {
          "name": "OM Chapter 1: Udhiram - The Blood Wood [Hindi][CAM]",
          "slug": "om-chapter-1-udhiram-the-blood-wood-hindi-cam-A6Ogm9H3IQ4",
          "badge": "Hindi",
          "rating": "6.1",
          "year": "2026-10-16"
        }
      ]
    }
  ]
}
```

## 13. TV Series

**GET** `/tv-series`

```bash
curl "https://zenoplayer-theta.vercel.app/api/public/mb/tv-series"
```

**Example response**

```json
{
  "total_sections": 4,
  "sections": [
    {
      "section": " Hot TV Series",
      "count": 46,
      "more_url": null,
      "movies": [
        {
          "name": "The Remarried Empress [Hindi]",
          "slug": "the-remarried-empress-hindi-UWTMPFBO982",
          "poster_url": "https://example.com/poster.jpg",
          "url": "https://zenoplayer-theta.vercel.app/api/public/mb/detail/the-remarried-empress-hindi-UWTMPFBO982",
          "badge": "Hindi",
          "rating": "7.2",
          "year": "2026-01-01"
        }
      ]
    }
  ]
}
```

## 14. TV Sections

**GET** `/tv-series/sections`

```bash
curl "https://zenoplayer-theta.vercel.app/api/public/mb/tv-series/sections"
```

**Example response**

```json
{
  "total": 4,
  "sections": [
    {
      "name": " Hot TV Series",
      "count": 46,
      "more_url": null
    }
  ]
}
```

## 15. TV Section

**GET** `/tv-series/section/{name}`

```bash
curl "https://zenoplayer-theta.vercel.app/api/public/mb/tv-series/section/%F0%9F%94%A5%20Hot%20TV%20Series"
```

**Example response**

```json
{
  "results": [
    {
      "section": " Hot TV Series",
      "more_url": null,
      "count": 46,
      "movies": [
        {
          "name": "The Remarried Empress [Hindi]",
          "slug": "the-remarried-empress-hindi-UWTMPFBO982",
          "badge": "Hindi",
          "rating": "7.2",
          "year": "2026-01-01"
        }
      ]
    }
  ]
}
```

## 16. Animation

**GET** `/animation`

```bash
curl "https://zenoplayer-theta.vercel.app/api/public/mb/animation"
```

**Example response**

```json
{
  "total_sections": 3,
  "sections": [
    {
      "section": " Popular Animation",
      "count": 48,
      "more_url": null,
      "movies": [
        {
          "name": "Overgeared [Hindi]",
          "slug": "overgeared-hindi-IUfYcwEsR4a",
          "poster_url": "https://example.com/poster.jpg",
          "url": "https://zenoplayer-theta.vercel.app/api/public/mb/detail/overgeared-hindi-IUfYcwEsR4a",
          "badge": "Hindi",
          "rating": "7.9",
          "year": "2026-09-27"
        }
      ]
    }
  ]
}
```

## 17. Animation Sections

**GET** `/animation/sections`

```bash
curl "https://zenoplayer-theta.vercel.app/api/public/mb/animation/sections"
```

**Example response**

```json
{
  "total": 3,
  "sections": [
    {
      "name": " Popular Animation",
      "count": 48,
      "more_url": null
    },
    {
      "name": "🆕 Latest Animation",
      "count": 41,
      "more_url": null
    },
    {
      "name": "🇯🇵 Japanese Anime",
      "count": 48,
      "more_url": null
    }
  ]
}
```

## 18. Animation Section

**GET** `/animation/section/{name}`

```bash
curl "https://zenoplayer-theta.vercel.app/api/public/mb/animation/section/%E2%9C%A8%20Popular%20Animation"
```

**Example response**

```json
{
  "results": [
    {
      "section": " Popular Animation",
      "more_url": null,
      "count": 48,
      "movies": [
        {
          "name": "Overgeared [Hindi]",
          "slug": "overgeared-hindi-IUfYcwEsR4a",
          "badge": "Hindi",
          "rating": "7.9",
          "year": "2026-09-27"
        }
      ]
    }
  ]
}
```

## 19. Anime

**GET** `/anime`

```bash
curl "https://zenoplayer-theta.vercel.app/api/public/mb/anime"
```

**Example response**

```json
{
  "section": "Anime",
  "count": 11,
  "movies": [
    {
      "name": "Please Put Them On, Takamine-san",
      "poster_url": "https://example.com/poster.jpg",
      "slug": "please-put-them-on-takamine-san-oQeDralAQ51",
      "badge": null,
      "type": 2,
      "year": "2025-04-02"
    }
  ]
}
```

## 20. Curated Anime

**GET** `/curated-anime`

```bash
curl "https://zenoplayer-theta.vercel.app/api/public/mb/curated-anime"
```

**Example response**

```json
{
  "sections": []
}
```

An empty array means no curated sections are currently available. When populated, `sections` contains the curated groups and their titles.

## 21. Rankings

**GET** `/ranking`

```bash
curl "https://zenoplayer-theta.vercel.app/api/public/mb/ranking"
```

**Live check result**

```http
HTTP/1.1 500 Internal Server Error
content-type: text/html
```

> ⚠️ This endpoint returned a server error during the latest documentation check. A successful JSON response example is not available yet. The endpoint is listed for reference, but integration should handle this error until the route is healthy.

## 22. Ranking Sections

**GET** `/ranking/sections`

```bash
curl "https://zenoplayer-theta.vercel.app/api/public/mb/ranking/sections"
```

**Live check result**

```http
HTTP/1.1 500 Internal Server Error
content-type: text/html
```

> ⚠️ This route also returned a server error during the latest check. No success JSON has been verified yet.

## 23. Ranking Section

**GET** `/ranking/section/{name}`

```bash
curl "https://zenoplayer-theta.vercel.app/api/public/mb/ranking/section/Top%20Rated"
```

**Live check result**

```http
HTTP/1.1 500 Internal Server Error
content-type: text/html
```

> ⚠️ This route returned a server error during the latest check. No success JSON has been verified yet.

## 24. Search

**GET** `/search?q={query}`

| Parameter | Required | Description |
|:--|:--:|:--|
| `q` | Yes | Search text |

```bash
curl -G "https://zenoplayer-theta.vercel.app/api/public/mb/search" \
  --data-urlencode "q=solo leveling"
```

**Example response**

```json
{
  "query": "solo leveling",
  "count": 8,
  "movies": [
    {
      "name": "Solo Leveling: ReAwakening [CAM] [English]",
      "poster_url": "https://example.com/poster.jpg",
      "url": "https://zenoplayer-theta.vercel.app/api/public/mb/detail/solo-leveling-reawakening-cam-english-QiY3qlGxZZ4",
      "slug": "solo-leveling-reawakening-cam-english-QiY3qlGxZZ4",
      "badge": "English"
    }
  ]
}
```

## 25. Search Suggestions

**GET** `/search/suggest?q={query}`

| Parameter | Required | Description |
|:--|:--:|:--|
| `q` | Yes | Partial title text |

```bash
curl -G "https://zenoplayer-theta.vercel.app/api/public/mb/search/suggest" \
  --data-urlencode "q=solo"
```

**Example response**

```json
{
  "query": "solo",
  "suggestions": [
    "Solo Leveling [Hindi]",
    "solo leveling season 3",
    "Solo Leveling"
  ]
}
```

## 26. Title Details

**GET** `/detail/{slug}`

Use the `slug` from a search or catalogue response.

```bash
curl "https://zenoplayer-theta.vercel.app/api/public/mb/detail/the-remarried-empress-hindi-UWTMPFBO982"
```

**Example response**

```json
{
  "slug": "the-remarried-empress-hindi-UWTMPFBO982",
  "metadata": {
    "id": "1789038705722774000",
    "title": "The Remarried Empress [Hindi]",
    "description": "Empress Navier is shocked when her husband seeks divorce.",
    "release_date": "2026-01-01",
    "duration": "0",
    "genre": "Drama,History,Romance",
    "country": "Korea",
    "poster": "https://example.com/poster.jpg",
    "dubs": [
      {
        "subjectId": "579116273137862480",
        "lanName": "Original Audio",
        "lanCode": "ko",
        "original": true,
        "type": 0,
        "detailPath": "the-remarried-empress-hindi-aVOAhKemMG"
      }
    ],
    "seasons": [
      {
        "se": 1,
        "maxEp": 10,
        "allEp": "",
        "resolutions": [
          {
            "resolution": 480,
            "epNum": 10
          }
        ]
      }
    ]
  },
  "streams": {
    "available": false,
    "mp4": null,
    "hls": null,
    "sources": [],
    "subtitles": [],
    "message": "No licensed playback provider configured. Set PLAYBACK_API_URL."
  }
}
```

**Important:** `streams.available` is currently `false` in the checked response. Do not assume a playable MP4/HLS stream is available.

## 27. Episodes

**GET** `/episodes/{slug}`

```bash
curl "https://zenoplayer-theta.vercel.app/api/public/mb/episodes/the-remarried-empress-hindi-UWTMPFBO982"
```

**Example response**

```json
{
  "slug": "the-remarried-empress-hindi-UWTMPFBO982",
  "subject_id": "1789038705722774000",
  "total_seasons": 1,
  "seasons": [
    {
      "season": 1,
      "episode_count": 10,
      "episodes": [
        {
          "name": "Episode 1",
          "ep": 1,
          "se": 1,
          "watch_url": "https://zenoplayer-theta.vercel.app/api/public/mb/watch/1789038705722774000?detail_path=the-remarried-empress-hindi-UWTMPFBO982&se=1&ep=1&resolution=480",
          "download_url": "https://zenoplayer-theta.vercel.app/api/public/mb/download/1789038705722774000?detail_path=the-remarried-empress-hindi-UWTMPFBO982&se=1&ep=1&resolution=480"
        }
      ]
    }
  ]
}
```

For a movie with no episodes, the API may return:

```json
{
  "slug": "movie-slug",
  "message": "No seasons/episodes found. This might be a movie.",
  "seasons": []
}
```

---

# Integration Recipes

## Telegram Bot — Python

```python
import requests

API = "https://zenoplayer-theta.vercel.app/api/public/mb"

def search_titles(query):
    response = requests.get(
        API + "/search",
        params={"q": query},
        timeout=20
    )
    response.raise_for_status()
    data = response.json()

    buttons = []
    for item in data.get("movies", []):
        buttons.append({
            "title": item.get("name"),
            "slug": item.get("slug"),
            "url": item.get("url")
        })
    return buttons

for result in search_titles("solo leveling"):
    print(result["title"], result["url"])
```

## Website / JavaScript

```javascript
const API = "https://zenoplayer-theta.vercel.app/api/public/mb";

async function searchTitles(query) {
  const url = new URL(API + "/search");
  url.searchParams.set("q", query);

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("API request failed: " + response.status);
  }

  return await response.json();
}

searchTitles("solo leveling").then(data => {
  data.movies.forEach(item => {
    console.log(item.name, item.poster_url, item.slug);
  });
});
```

## Android / Kotlin

```kotlin
val url = "https://zenoplayer-theta.vercel.app/api/public/mb/search?q=solo%20leveling"
// Send a GET request with your HTTP client.
// Parse the JSON response using your preferred JSON library.
```

---

## Common Response Fields

| Field | Description |
|:--|:--|
| `name` / `title` | Display title |
| `slug` | Identifier for detail and episode requests |
| `poster_url` / `poster` | Poster image |
| `url` | API detail URL, when supplied |
| `badge` | Language/category label; may be null |
| `year` / `release_date` | Release information |
| `count` | Number of items in a collection |
| `movies` | List of catalogue items |
| `sections` | Grouped collections |
| `more_url` | Additional collection URL; may be null |
| `watch_url` | Episode watch endpoint |
| `download_url` | Episode download endpoint |

---

## Errors & Rate Limits

| HTTP Status | Meaning |
|:--:|:--|
| `200` | Request successful |
| `400` | Missing or invalid parameter |
| `403` | Request rejected |
| `404` | Endpoint or title not found |
| `429` | Rate limit reached |
| `500–599` | Server or upstream error |

**Configured rate limits**

- General API routes: **240 requests/minute** per detected client IP
- Media-related routes: **45 requests/minute** per detected client IP
- Rate-limited responses may include `Retry-After: 60`

**CORS:** Public browser access is enabled with `Access-Control-Allow-Origin: *`.

---

## Integration Tips

1. Get the `slug` from a search or catalogue result. Use that slug for `/detail/{slug}` and `/episodes/{slug}`.
2. URL-encode section names and search values.
3. Check the HTTP status before parsing the response.
4. Cache catalogue responses where practical; avoid polling on every screen refresh.
5. Treat optional fields as nullable and handle empty arrays.
6. Do not assume playback URLs will always be available.

> **Note:** Catalogue data and upstream availability can change. The examples are shortened for readability; always use the live JSON response as the source of truth.

---

**Felix Movies API** · Developer Reference
