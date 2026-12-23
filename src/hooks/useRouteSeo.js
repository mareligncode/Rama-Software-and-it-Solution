import { useEffect } from "react"
import { useLocation } from "react-router-dom"

const SITE_URL = "https://www.ramaitsolution.com"
const DEFAULT_TITLE = "RAMA Software | Your Technology Partner"
const DEFAULT_DESCRIPTION =
  "RAMA Software & IT Solutions — Engineering enterprise ERP platforms, secure networks, cloud systems, custom software, and 24/7 managed cybersecurity in Ethiopia."

const ROUTE_META = {
  "/": {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  },
  "/careers": {
    title: "Careers | RAMA Software",
    description: "Explore open engineering, IT, and technology career opportunities at RAMA Software & IT Solutions.",
    robots: "index, follow",
  },
  "/internships": {
    title: "Internships | RAMA Software",
    description: "Apply for software engineering, networking, and cybersecurity internship programs at RAMA Software.",
    robots: "index, follow",
  },
  "/news": {
    title: "News & Insights | RAMA Software",
    description: "Latest news, product updates, and technology insights from RAMA Software & IT Solutions.",
    robots: "index, follow",
  },
  "/events": {
    title: "Events | RAMA Software",
    description: "Upcoming workshops, tech events, and announcements from RAMA Software & IT Solutions.",
    robots: "index, follow",
  },
  "/privacy-policy": {
    title: "Privacy Policy | RAMA Software",
    description: "Read the RAMA Software & IT Solutions privacy policy and how we protect your information.",
    robots: "index, follow",
  },
  "/terms-of-service": {
    title: "Terms of Service | RAMA Software",
    description: "Review the terms of service for RAMA Software & IT Solutions websites and services.",
    robots: "index, follow",
  },
}

const NOINDEX_PREFIXES = [
  "/admin",
  "/employee",
  "/ma/yo/prote",
  "/verify",
  "/payment-letter",
  "/verify-letter",
  "/plan",
  "/notes",
]

function setMeta(selector, attr, key, content) {
  let el = document.querySelector(selector)
  if (!el) {
    el = document.createElement("meta")
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute("content", content)
}

function setCanonical(url) {
  let el = document.querySelector('link[rel="canonical"]')
  if (!el) {
    el = document.createElement("link")
    el.setAttribute("rel", "canonical")
    document.head.appendChild(el)
  }
  el.setAttribute("href", url)
}

export function useRouteSeo() {
  const { pathname } = useLocation()

  useEffect(() => {
    const isPrivate = NOINDEX_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    )

    const meta = ROUTE_META[pathname] || {
      title: isPrivate ? "Portal | RAMA Software" : DEFAULT_TITLE,
      description: DEFAULT_DESCRIPTION,
      robots: isPrivate ? "noindex, nofollow" : "index, follow",
    }

    const robotsValue = isPrivate ? "noindex, nofollow" : meta.robots
    const canonicalUrl =
      pathname === "/" ? `${SITE_URL}/` : `${SITE_URL}/#${pathname}`

    document.title = meta.title
    setMeta('meta[name="description"]', "name", "description", meta.description)
    setMeta('meta[name="robots"]', "name", "robots", robotsValue)
    setMeta('meta[property="og:title"]', "property", "og:title", meta.title)
    setMeta('meta[property="og:description"]', "property", "og:description", meta.description)
    setMeta('meta[property="og:url"]', "property", "og:url", canonicalUrl)
    setMeta('meta[name="twitter:title"]', "name", "twitter:title", meta.title)
    setMeta('meta[name="twitter:description"]', "name", "twitter:description", meta.description)
    setCanonical(canonicalUrl)
  }, [pathname])
}
