#!/usr/bin/env python3
"""Verify The Compassion Hub branding, author spelling, pricing, and message API."""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import urllib.request
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
API_URL = "https://zfpjgedcjdhxvdbthikt.supabase.co/functions/v1/compassion-messages"
PORTRAIT_PATH = ROOT / "assets" / "library" / "brand" / "pamella-grear.jpg"
EXPECTED_PORTRAIT_SHA256 = "9adbbbc2efea4c4ddce105960cb7a114c9f0eef7b5e8e5c40fc24296be3f682d"
LOGO_PATH = ROOT / "assets" / "library" / "brand" / "a-cup-of-compassion-logo.jpg"
EXPECTED_LOGO_SHA256 = "727737f7a7ac557eef20ee06009080183cb175f75afa434ffe66697da4c83ddc"
APP_PATHS = [
    ROOT / "index.html",
    ROOT / "manifest.webmanifest",
    ROOT / "README.md",
    ROOT / "app.js",
    ROOT / "app.css",
    ROOT / "vercel.json",
    ROOT / "package.json",
    *sorted((ROOT / "src").glob("*.js")),
    *sorted((ROOT / "api").glob("*.js")),
    ROOT / "supabase" / "config.toml",
    ROOT / "supabase" / "functions" / "compassion-messages" / "index.ts",
    ROOT / "supabase" / "migrations" / "20260818022152_create_compassion_messages.sql",
    ROOT / "supabase" / "migrations" / "20261209120000_add_compassion_message_replies.sql",
]


def require(condition: bool, message: str) -> None:
    if not condition:
        raise SystemExit(message)


def verify_sources() -> None:
    incorrect = re.compile(r"(?<![A-Za-z])Pam" + r"ela(?![A-Za-z])", re.IGNORECASE)
    retired_byline = re.compile(r"\bPamell?a\s+Foster" + r"-Grear\b", re.IGNORECASE)
    for path in APP_PATHS:
        text = path.read_text(encoding="utf-8")
        require(not incorrect.search(text), f"Incorrect author spelling in {path.relative_to(ROOT)}")
        require(not retired_byline.search(text), f"Retired author byline in {path.relative_to(ROOT)}")

    index = (ROOT / "index.html").read_text(encoding="utf-8")
    data = (ROOT / "src" / "data.js").read_text(encoding="utf-8")
    screens = (ROOT / "src" / "screens.js").read_text(encoding="utf-8")
    app = (ROOT / "app.js").read_text(encoding="utf-8")
    edge = (ROOT / "supabase" / "functions" / "compassion-messages" / "index.ts").read_text(encoding="utf-8")
    migration = (ROOT / "supabase" / "migrations" / "20260818022152_create_compassion_messages.sql").read_text(encoding="utf-8")

    require("name: 'The Compassion Hub'" in data, "Canonical app name is missing")
    require("author: 'Pamella Grear'" in data, "Canonical author is missing")
    require("portrait: '/assets/library/brand/pamella-grear.jpg'" in data, "Canonical Pamella portrait is not wired")
    require(PORTRAIT_PATH.is_file(), "Canonical Pamella portrait is missing")
    require(
        hashlib.sha256(PORTRAIT_PATH.read_bytes()).hexdigest() == EXPECTED_PORTRAIT_SHA256,
        "Canonical Pamella portrait does not match the approved image",
    )
    pamella_images = sorted(
        path for path in (ROOT / "assets").rglob("*")
        if path.is_file() and "pamella" in path.name.lower()
    )
    require(pamella_images == [PORTRAIT_PATH], "More than one Pamella portrait asset is present")
    require(screens.count('data-author-portrait') == 1, "Pamella portrait must render exactly once")
    require(screens.count('BRAND.portrait') == 1, "Pamella portrait must have exactly one app reference")
    require(LOGO_PATH.is_file(), "Official A Cup of Compassion logo is missing")
    require(
        hashlib.sha256(LOGO_PATH.read_bytes()).hexdigest() == EXPECTED_LOGO_SHA256,
        "Official logo does not match the approved attachment",
    )
    require("logo: '/assets/library/brand/a-cup-of-compassion-logo.jpg?v=official-brand-20260818'" in data, "Official logo is not wired")
    require("cupMark" not in screens and "cupMark" not in (ROOT / "src" / "components.js").read_text(encoding="utf-8"), "A substitute logo remains in the app UI")
    require(index.count("a-cup-of-compassion-logo.jpg") == 2, "Official logo is not used for browser install branding")
    manifest = (ROOT / "manifest.webmanifest").read_text(encoding="utf-8")
    require("a-cup-of-compassion-logo.jpg" in manifest and "icon.svg" not in manifest, "Manifest does not use the official logo")
    require("COVER_ASSET_REVISION = 'pamella-grear-20260818'" in data, "Corrected cover revision is missing")
    require(index.count("?v=pamella-grear-20260818") == 2, "Social cover previews are not revisioned")
    require("socialUrl: 'https://www.instagram.com/acupofcompassion'" in data, "Instagram URL is incorrect")
    require("series: 'A Cup of Compassion'" in data, "Canonical series name is missing")
    require("INDIVIDUAL_EBOOK_PRICE = 7.99" in data, "Individual ebook price is not $7.99")
    require("price: 4.99" not in data, "A stale $4.99 price remains")
    require(data.count("price: INDIVIDUAL_EBOOK_PRICE") == 12, "Expected 12 canonical individual-price uses")
    require("id: 'compassion-legacy-journal'" in data, "Compassion Legacy Journal is missing")
    require("originalPrice: 37" in data and "price: 25" in data, "Journal sale pricing is incorrect")
    require("The-Compassion-Legacy-Journal.pdf" in data, "Journal PDF is not wired to the marketplace")
    require("product.free || owned" in screens, "Paid downloads are not gated behind ownership")
    require("autocomplete=\"cc-number\"" not in screens, "A fake card-entry form remains")
    require("data-purchase" not in screens and "data-purchase" not in app, "A simulated purchase action remains")
    require("data-stripe-checkout" in screens, "Stripe checkout action is missing")
    require("/api/create-checkout-session" in app, "Stripe Checkout Session endpoint is not wired")
    require("/api/checkout-session?session_id=" in app, "Paid Checkout Session verification is missing")
    require("unlockPurchasedProducts(payload.productIds)" in app, "Paid products do not unlock after server verification")
    stripe_create = (ROOT / "api" / "create-checkout-session.js").read_text(encoding="utf-8")
    stripe_verify = (ROOT / "api" / "checkout-session.js").read_text(encoding="utf-8")
    stripe_catalog = (ROOT / "api" / "stripe-catalog.js").read_text(encoding="utf-8")
    require("checkout.sessions.create" in stripe_create, "Hosted Stripe Checkout Sessions are not used")
    require("price_data" in stripe_create and "unit_amount: product.unitAmount" in stripe_create, "Server-authoritative Stripe pricing is missing")
    require("payment_method_types" not in stripe_create, "Stripe payment methods should be managed dynamically in Dashboard")
    require("process.env.STRIPE_SECRET_KEY" in stripe_create and "process.env.STRIPE_SECRET_KEY" in stripe_verify, "Stripe secret key env wiring is missing")
    require("payment_status !== 'paid'" in stripe_verify, "Checkout success is not verified as paid")
    require(stripe_catalog.count("unitAmount: 799") == 6, "Stripe catalogue is missing the six $7.99 eBooks")
    require("unitAmount: 2500" in stripe_catalog, "Stripe catalogue prices are incomplete")
    # Nothing may be charged before it can be delivered. The $149 group licence
    # has no downloadable editions and no fulfilment process, so it must stay
    # out of both the marketplace and the server-authoritative catalogue.
    require("'church-license':" not in stripe_catalog, "The unfulfillable group licence is chargeable again")
    require("unitAmount: 14900" not in stripe_catalog, "The unfulfillable group licence is priced for checkout again")
    require(
        re.search(r"id: 'church-license',[^}]*buyable: false", data) is not None,
        "The unfulfillable group licence is marked buyable again",
    )
    require('class="cart-btn"' not in screens, "A duplicate screen-level cart button remains")
    require("screens.messages" in screens, "Messages page is missing")
    require("data-compassion-form" in screens, "Compassion form is missing")
    require("message-requirements" in screens, "Required-field guidance is missing")
    require("Nothing stored about you" not in screens, "Welcome privacy promise conflicts with public messages")
    require("No account or analytics" in screens, "Qualified welcome privacy text is missing")
    require("loadCompassionMessages" in app, "Message loading behavior is missing")
    require("screens.admin" in screens, "Message admin page is missing")
    require("noteReply(item)" in screens, "Public replies are not rendered under messages")
    require("sessionStorage" in app and "localStorage.setItem(ADMIN_KEY" not in app, "Admin passcode must stay in session storage")
    require("ADMIN_READY" in edge and "x-admin-passcode" in edge, "Admin access is not gated by the passcode")
    require("reply,replied_at" in edge, "Public feed does not include replies")
    require("COMPASSION_API_URL" in app, "Message API wiring is missing")
    require(app.count("signal: timeoutSignal(") == app.count("await fetch(") == 5, "Browser network requests need timeouts")
    require("rpc/submit_compassion_message" in edge, "Atomic submission RPC is not wired")
    require("countQuery" not in edge, "Non-atomic count-then-insert flow remains")
    require("serviceFetch" in edge and "AbortSignal.timeout" in edge, "Edge requests need timeouts")
    require("pg_advisory_xact_lock" in migration, "Atomic rate-limit lock is missing")
    require("'The Compassion Hub', 'A note from us'" in migration, "Seed messages are not marked as examples")

    json.loads(manifest)
    json.loads((ROOT / "vercel.json").read_text(encoding="utf-8"))
    package = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))
    require(package.get("dependencies", {}).get("stripe") == "22.5.0", "Stripe SDK is not pinned to the verified release")


def verify_live_api() -> None:
    request = urllib.request.Request(API_URL, headers={"Accept": "application/json"})
    with urllib.request.urlopen(request, timeout=20) as response:
        require(response.status == 200, f"Message API returned HTTP {response.status}")
        payload = json.load(response)
    require(isinstance(payload, dict), "Message API returned a non-object payload")
    messages = payload.get("messages")
    require(isinstance(messages, list) and messages, "Message API returned no approved messages")
    required = {"id", "display_name", "community", "message", "created_at"}
    require(
        all(isinstance(item, dict) and required <= set(item) for item in messages),
        "Message API returned an incomplete record",
    )


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--live", action="store_true", help="Also verify the deployed public message API")
    args = parser.parse_args()

    verify_sources()
    if args.live:
        verify_live_api()
    print("Compassion Hub verification passed" + (" (including live API)" if args.live else ""))


if __name__ == "__main__":
    main()
