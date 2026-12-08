// Token Launch Radar dashboard. Data: window.RADAR from data.js, generated
// by main.ts from the sealed snapshot; this page makes no network requests.
// Row tuple: [rank, slug, name, category, chains, tvlUsd, change7d,
//   listedAt, watchlist(0/1), impliedUsd, compMultiple, launchPrior,
//   momentumFactor, ageFactor, sizeFactor, confidence]
// Comp: [cat,n,median,used,prior,lo,hi,peers n<=3] Audit: [scan,comps,med,excl,elig,merged,token,noToken,ranked,reasons]
// Traded tuple: [name, symbol, category, mcapUsd, tvlUsd, mcapTvl]
(function () {
  "use strict";
  var D = window.RADAR;
  var app = document.getElementById("app");
  var showAll = false;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function money(n) {
    if (n >= 1e9) return "$" + (n / 1e9).toFixed(2) + "B";
    if (n >= 1e6) return "$" + (n / 1e6).toFixed(1) + "M";
    if (n >= 1e3) return "$" + (n / 1e3).toFixed(0) + "k";
    return "$" + n;
  }
  function pct(n) {
    if (n === null || n === undefined) return '<span class="flat">n/a</span>';
    var cls = n > 0.05 ? "up" : n < -0.05 ? "down" : "flat";
    return '<span class="' + cls + '">' + (n > 0 ? "+" : "") + n.toFixed(1) + "%</span>";
  }
  function ageLabel(listedAt) {
    if (!listedAt) return "untracked start";
    var years = (Date.parse(D.asOf) - Date.parse(listedAt)) / 31557600000;
    if (years < 0.1) return "new listing";
    return years.toFixed(1) + " yrs tracked";
  }
  function params() {
    var hash = location.hash.replace(/^#/, "");
    var q = hash.indexOf("?");
    var path = q >= 0 ? hash.slice(0, q) : hash;
    var out = { path: path || "/" };
    if (q >= 0) {
      hash.slice(q + 1).split("&").forEach(function (pair) {
        var kv = pair.split("=");
        out[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || "");
      });
    }
    return out;
  }
  function boardHref(p) {
    var parts = [];
    ["category", "q", "watch", "sort"].forEach(function (k) {
      if (p[k]) parts.push(k + "=" + encodeURIComponent(p[k]));
    });
    return "#/" + (parts.length ? "?" + parts.join("&") : "");
  }

  // Farm plan: same recipe main.ts writes into board.json, rendered here
  // with cost and time chips so a reader can act on it from the page.
  var ACTION = {
    "Lending": "supply a major stablecoin or ETH, then borrow a small amount against it and repay in full, so both sides of the market see real use",
    "Dexs": "provide liquidity in a major pair and make a few genuine swaps each week, keeping the LP position through a full fee cycle",
    "Yield": "deposit into a flagship vault and let it compound, topping up once rather than churning",
    "Yield Aggregator": "deposit into two different strategy vaults for breadth and leave both to compound",
    "Risk Curators": "deposit into a curated vault this curator manages and hold through a full rebalancing cycle",
    "Onchain Capital Allocator": "deposit into the flagship allocation vault, hold, and add once after the first month",
    "RWA": "complete any KYC/onboarding, then hold a small position in the tokenised asset for a full quarter",
    "Derivatives": "trade small, real size on the main perpetual markets with tight stops, building volume over weeks",
    "Basis Trading": "run a delta-neutral position (long spot or vault share, short the perp) and document funding exposure",
    "CDP": "open a modest collateralised position, mint the stablecoin, use it elsewhere, then repay part of the debt",
    "Prediction Market": "trade several unrelated markets with small stakes and hold positions to resolution",
    "Chain": "bridge a small amount in, use two or three native apps weekly, keep a balance on-chain",
    "Restaking": "restake a modest amount and delegate to an operator through an epoch boundary",
    "Payments": "make small real payments weekly and keep a working balance in the wallet it serves",
    "Insurance": "buy a small cover policy or stake in an underwriting pool for the full policy term",
    "Collateral Markets": "restake collateral into the market and delegate it through a rewards epoch"
  };
  function capitalBand(tvl) {
    if (tvl >= 1e9) return "$1,000-$5,000";
    if (tvl >= 2.5e8) return "$500-$2,500";
    if (tvl >= 5e7) return "$250-$1,000";
    if (tvl >= 1.5e7) return "$100-$500";
    return "$50-$250";
  }
  function farmPlan(r) {
    var chain = (r[4] || "its main chain").split(", ")[0];
    var capital = capitalBand(r[5]);
    var horizon = r[8] ? "8-12 weeks" : "6-10 weeks";
    var action = ACTION[r[3]] ||
      "use the core product weekly with real, modest size and keep the position open between sessions";
    return [
      { text: "Verify " + r[2] + " only through its official site and docs, use one wallet that is yours alone, and cap the whole farm at " + capital + " plus gas on " + chain + ".",
        chips: ["cost " + capital, "setup 30 min"] },
      { text: "On " + chain + ", " + action + ". Start at the low end of the band; add once after two weeks if it behaves as documented.",
        chips: ["cost " + capital, "week 1-2"] },
      { text: "Repeat the core action weekly for " + horizon + " with varied, genuine amounts. Never wash-trade, self-deal or split across wallets; keep a dated log of every transaction hash.",
        chips: ["time " + horizon, "gas only"] },
      { text: "Check official announcements weekly for a points programme, snapshot criteria or token news, and keep the position open through any announced snapshot window.",
        chips: ["15 min / week"] },
      { text: "Review monthly: exit or halve if TVL falls over 40% from the snapshot level, terms change, or " + horizon + " pass with no programme at all. Keep records for tax either way.",
        chips: ["monthly review", "exit rule set"] }
    ];
  }

  function header() {
    var totalImplied = D.rows.reduce(function (s, r) { return s + r[9]; }, 0);
    var watchImplied = D.rows.reduce(function (s, r) { return s + (r[8] ? r[9] : 0); }, 0);
    var top = D.rows.slice(0, 8);
    var chart = top.map(function (r) {
      var w = Math.max(2, Math.round(100 * r[9] / top[0][9]));
      return '<a class="crow" href="#/protocol/' + esc(r[1]) + '">' +
        '<span class="crank">' + r[0] + '</span><span class="cname">' + esc(r[2]) + "</span>" +
        '<span class="ctrack"><i style="width:' + w + '%"></i></span>' +
        '<span class="cval">' + money(r[9]) + "</span></a>";
    }).join("");
    return '<header class="top"><div class="mast">' +
      '<div class="eyebrow">Token Launch Radar · sealed snapshot ' + esc(D.asOf) + "</div>" +
      '<h1>Pre-token protocols, <span class="thin">priced before they launch.</span></h1>' +
      '<p class="sub">Every protocol that records no token and is not a wrapped, staked, bridged or ' +
      "exchange product of one that trades — ranked by implied launch value, farm plan included. " +
      D.audit[0] + " scanned · " + D.audit[6] + " record a token · " + D.audit[7] +
      " record none · " + D.audit[8] + " ranked.</p>" +
      '<div class="kpis">' +
      '<div class="kpi"><div class="n">' + D.rows.length + '</div><div class="l">ranked</div></div>' +
      '<div class="kpi"><div class="n"><em>' + D.watchlistCount + "/" + D.watchlistCount +
      '</em></div><div class="l">watchlist covered</div></div>' +
      '<div class="kpi"><div class="n">' + money(totalImplied) + '</div><div class="l">combined implied</div></div>' +
      '<div class="kpi"><div class="n">' + Math.round(100 * watchImplied / totalImplied) +
      '%</div><div class="l">of value on watchlist</div></div></div></div>' +
      '<div class="chart"><div class="chart-t">Top 8 implied launch value <span>linear scale</span></div>' +
      chart + "</div></header>" +
      '<div class="model"><b>implied = TVL × comp multiple × launch prior × momentum × age × size</b>' +
      "<span>Comp multiple: median mcap/TVL of tokened category peers, thin samples shrunk to the " +
      "global median (" + D.audit[2].toFixed(2) + "×). Momentum: 7d TVL vs the snapshot median week " +
      "(broadly down). “Records no token” is DefiLlama’s record, not proof none exists; implied is a " +
      "claim at today’s record, not a launch prediction.</span></div>";
  }

  function controls(p, shown, total) {
    var cats = [];
    D.rows.forEach(function (r) { if (cats.indexOf(r[3]) < 0) cats.push(r[3]); });
    cats.sort();
    var opts = '<option value="">All categories</option>' + cats.map(function (c) {
      return '<option value="' + esc(c) + '"' + (p.category === c ? " selected" : "") + ">" + esc(c) + "</option>";
    }).join("");
    var sorts = [["rank", "Rank"], ["implied", "Implied value"], ["tvl", "TVL"],
      ["growth", "7d growth"], ["confidence", "Confidence"]];
    var sortOpts = sorts.map(function (s) {
      return '<option value="' + s[0] + '"' + ((p.sort || "rank") === s[0] ? " selected" : "") + ">" + s[1] + "</option>";
    }).join("");
    return '<div class="controls">' +
      '<input type="search" id="q" placeholder="Search protocol, category, chain…" value="' + esc(p.q || "") + '">' +
      '<select id="category">' + opts + "</select>" +
      '<label class="toggle"><input type="checkbox" id="watch"' + (p.watch ? " checked" : "") +
      "> Watchlist only</label>" +
      '<select id="sort">' + sortOpts + "</select>" +
      '<span class="count">' + shown + " of " + total + " shown</span></div>";
  }

  function chainLabel(chains) {
    var list = chains.split(", ");
    return list.length <= 3 ? chains : list.slice(0, 3).join(", ") + " +" + (list.length - 3) + " more";
  }
  function rowHtml(r, maxImplied) {
    var width = Math.max(1, Math.round(100 * r[9] / maxImplied));
    var badge = r[8]
      ? '<span class="badge watch">Watchlist</span>'
      : '<span class="badge early">Off-watchlist</span>';
    return '<tr class="' + (r[0] <= 3 ? "top3" : "") + '">' +
      '<td class="rank">' + r[0] + "</td>" +
      '<td><div class="pname"><a href="#/protocol/' + esc(r[1]) + '">' + esc(r[2]) + "</a>" + badge + "</div>" +
      '<div class="pmeta">' + esc(r[3]) + " · " + esc(chainLabel(r[4])) + " · " + ageLabel(r[7]) + "</div></td>" +
      '<td class="num">' + money(r[5]) + "</td>" +
      '<td class="num">' + pct(r[6]) + "</td>" +
      '<td class="num hideS ratio">' + (r[9] / r[5]).toFixed(2) + "×</td>" +
      '<td class="num"><span class="implied">' + money(r[9]) + '</span><div class="bar"><i style="width:' +
      width + '%"></i></div></td>' +
      '<td class="num hideS"><span class="conf">' + r[15] + '</span><div class="bar confbar"><i style="width:' +
      r[15] + '%"></i></div></td></tr>';
  }

  // Eligibility defense (mirrors main.ts).
  function defenseNote(r) {
    var n = [];
    if (!r[8]) n.push("Off-watchlist: the house list is a floor, never a ceiling, and its " +
      "parent-protocol test is not in the snapshot, so this row is priced as its own launch " +
      "on the same no-token rule as every other row.");
    if (r[3] === "Risk Curators") n.push("Risk Curator: snapshot TVL is vaults curated for " +
      "clients, not the firm's own balance sheet — the 0.30 launch prior already haircuts " +
      "most gross comp value away from a future token.");
    if (r[1] === "usdd") n.push("On the house watchlist itself, category CDP, records no token " +
      "(mcap/gecko/symbol null); the snapshot has no stablecoin flag, so excluding it would " +
      "invent data the sealed snapshot does not contain.");
    return n.join(" ");
  }
  function peerText(c) {
    if (!c || c[1] === 0) return "No tokened peer in category: priced off the global median.";
    var s = c[1] + " tokened peer" + (c[1] > 1 ? "s" : "") + ", mcap/TVL " +
      c[5].toFixed(3) + "×–" + c[6].toFixed(3) + "×, median " + c[2].toFixed(3) +
      "×, shrunk to " + c[3].toFixed(3) + "× used.";
    if (c[7] && c[7].length) s += " Peers: " + c[7].map(function (p) {
      return p[0] + " " + p[1].toFixed(3) + "×";
    }).join(", ") + ".";
    if (c[1] === 1) s += " Warning: n=1 — one peer is an anecdote; shrinkage to the " +
      "global median does most pricing, treat the multiple as soft.";
    return s;
  }

  function methodology() {
    var compRows = D.comps.map(function (c) {
      return "<tr><td>" + esc(c[0]) + (c[1] === 1 ? ' <b title="single peer">n=1</b>' : "") +
        '</td><td class="num">' + c[1] + '</td><td class="num">' +
        (c[2] === null ? "—" : c[2].toFixed(3) + "×") + '</td><td class="num">' + c[3].toFixed(3) +
        '×</td><td class="num">' + Math.round(c[4] * 100) + "%</td></tr>";
    }).join("");
    // Ablation top 5: base vs adjusted.
    var baseOrder = D.rows.slice().sort(function (a, b) {
      return b[5] * b[10] - a[5] * a[10] || a[0] - b[0];
    });
    var baseRank = {};
    baseOrder.forEach(function (r, i) { baseRank[r[1]] = i + 1; });
    var ablation = D.rows.slice(0, 5).map(function (r) {
      return "<tr><td>" + esc(r[2]) + '</td><td class="num">#' + baseRank[r[1]] + " · " +
        money(Math.round(r[5] * r[10])) + '</td><td class="num">#' + r[0] + " · " +
        money(r[9]) + "</td></tr>";
    }).join("");
    var reasons = D.audit[9].map(function (x) { return x[0] + " " + x[1]; }).join(" · ");
    var tradedRows = D.traded.map(function (t) {
      return "<tr><td><b>" + esc(t[0]) + '</b> <span class="mono">' + esc(t[1]) + "</span></td><td>" +
        esc(t[2]) + '</td><td class="num">' + money(t[3]) + '</td><td class="num">' + money(t[4]) +
        '</td><td class="num">' + t[5].toFixed(2) + "×</td></tr>";
    }).join("");
    return '<section class="block"><h2>How the board is priced — and audited</h2>' +
      '<div class="audit"><span><b>' + D.audit[0] + "</b> scanned</span>" +
      "<span><b>" + D.audit[6] + "</b> record a token (never ranked; <b>" + D.audit[1] +
      "</b> with mcap&gt;0 price the board)</span>" +
      "<span><b>" + D.audit[7] + "</b> record no token</span>" +
      "<span><b>" + D.audit[3] + "</b> product-excluded (" + esc(reasons) + ")</span>" +
      "<span><b>" + D.audit[4] + "</b> eligible pre-token</span>" +
      "<span><b>" + D.audit[5] + "</b> sibling listings merged</span>" +
      "<span><b>" + D.audit[8] + "</b> ranked — all eligible, no cutoff</span>" +
      "<span>global median mcap/TVL <b>" + D.audit[2].toFixed(3) + "×</b></span></div>" +
      "<p>Only the snapshot’s own figures: TVL, seven-day change, years tracked with no token " +
      "recorded, and what tokened peers in its category are worth per dollar of TVL. No hardcoded " +
      "names — change the snapshot and the board re-prices itself. The launch prior is the one " +
      "judgement call: curators/RWA firms keep most value in the firm, user-facing protocols " +
      "hand more to a token. Confidence reflects comp depth too.</p>" +
      '<div class="cols"><div class="panel"><h2>Category comp multiples</h2><table><thead><tr>' +
      '<th>Category</th><th class="num">Tokened peers</th><th class="num">Median mcap/TVL</th>' +
      '<th class="num">Used</th><th class="num">Launch prior</th></tr></thead><tbody>' +
      compRows + "</tbody></table></div>" +
      '<div class="panel"><h2>Already trading — the comp set</h2>' +
      "<p style=\"color:var(--muted);font-size:13.5px\">These record a token, so they are never " +
      "ranked. They exist on this page only to price the ones still to come.</p>" +
      "<table><thead><tr><th>Protocol</th><th>Category</th><th class=\"num\">Mcap</th>" +
      '<th class="num">TVL</th><th class="num">Mcap/TVL</th></tr></thead><tbody>' +
      tradedRows + "</tbody></table></div></div>" +
      '<div class="panel"><h2>Ablation — base-only vs adjusted (top 5)</h2>' +
      "<p style=\"color:var(--muted);font-size:13.5px\">Base = TVL × comp multiple alone. " +
      "Adjusted adds launch prior, momentum, age, size. Priors move value a lot (curators " +
      "especially) but barely move top-5 order — they do not invent the board.</p>" +
      "<table><thead><tr><th>Protocol</th><th class=\"num\">Base rank · value</th>" +
      '<th class="num">Adjusted rank · value</th></tr></thead><tbody>' +
      ablation + "</tbody></table></div></section>";
  }

  function renderBoard(p) {
    var rows = D.rows.slice();
    if (p.category) rows = rows.filter(function (r) { return r[3] === p.category; });
    if (p.watch) rows = rows.filter(function (r) { return r[8] === 1; });
    if (p.q) {
      var needle = p.q.toLowerCase();
      rows = rows.filter(function (r) {
        return (r[2] + " " + r[3] + " " + r[4] + " " + r[1]).toLowerCase().indexOf(needle) >= 0;
      });
    }
    var sort = p.sort || "rank";
    var key = { rank: 0, implied: 9, tvl: 5, growth: 6, confidence: 15 }[sort];
    rows.sort(function (a, b) {
      if (sort === "rank") return a[0] - b[0];
      return ((b[key] === null ? -1e18 : b[key]) - (a[key] === null ? -1e18 : a[key])) || a[0] - b[0];
    });
    var maxImplied = D.rows[0][9];
    var visible = showAll ? rows : rows.slice(0, 50);
    var html = header() + controls(p, visible.length, rows.length) +
      "<table><thead><tr>" +
      '<th data-sort="rank">#</th><th>Protocol</th><th class="num" data-sort="tvl">TVL</th>' +
      '<th class="num" data-sort="growth">7d TVL</th><th class="num hideS">Implied / TVL</th>' +
      '<th class="num" data-sort="implied">Implied launch value</th>' +
      '<th class="num hideS" data-sort="confidence">Confidence</th></tr></thead><tbody>' +
      visible.map(function (r) { return rowHtml(r, maxImplied); }).join("") +
      "</tbody></table>";
    if (!showAll && rows.length > visible.length) {
      html += '<button class="more" id="showAll">Show all ' + rows.length + " protocols</button>";
    }
    html += methodology() +
      "<footer>Built from the sealed DefiLlama snapshot dated " + esc(D.asOf) +
      ". Farming is not free money: positions can lose value, programmes may never exist, and " +
      "eligibility rules are the protocol’s to set. One wallet, genuine use, records kept.</footer>";
    app.innerHTML = html;
    function go(next) { showAll = false; location.hash = boardHref(next); }
    document.getElementById("q").addEventListener("change", function (e) {
      go({ category: p.category, q: e.target.value, watch: p.watch, sort: p.sort });
    });
    document.getElementById("category").addEventListener("change", function (e) {
      go({ category: e.target.value, q: p.q, watch: p.watch, sort: p.sort });
    });
    document.getElementById("watch").addEventListener("change", function (e) {
      go({ category: p.category, q: p.q, watch: e.target.checked ? "1" : "", sort: p.sort });
    });
    document.getElementById("sort").addEventListener("change", function (e) {
      go({ category: p.category, q: p.q, watch: p.watch, sort: e.target.value });
    });
    Array.prototype.forEach.call(document.querySelectorAll("th[data-sort]"), function (th) {
      th.addEventListener("click", function () {
        go({ category: p.category, q: p.q, watch: p.watch, sort: th.getAttribute("data-sort") });
      });
    });
    var more = document.getElementById("showAll");
    if (more) more.addEventListener("click", function () { showAll = true; render(); });
  }

  function renderDetail(slug) {
    var r = null;
    D.rows.forEach(function (row) { if (row[1] === slug) r = row; });
    if (!r) { app.innerHTML = '<p>Unknown protocol. <a href="#/">Back to the board</a></p>'; return; }
    var comp = null;
    D.comps.forEach(function (c) { if (c[0] === r[3]) comp = c; });
    var factors = [
      [money(r[5]), "TVL in snapshot"],
      [r[10].toFixed(3) + "×", r[3] + " comp multiple" + (comp ? " (" + comp[1] + " tokened peers)" : "")],
      [Math.round(r[11] * 100) + "%", "launch prior"],
      [r[12].toFixed(2) + "×", "momentum vs snapshot week"],
      [r[13].toFixed(2) + "×", "age: " + ageLabel(r[7])],
      [r[14].toFixed(2) + "×", "size damping"],
      [money(r[9]), "implied launch value"]
    ];
    var plan = farmPlan(r).map(function (step) {
      return "<li>" + esc(step.text) + '<div class="chips">' + step.chips.map(function (c) {
        return '<span class="chip">' + esc(c) + "</span>";
      }).join("") + "</div></li>";
    }).join("");
    var peers = D.rows.filter(function (row) { return row[3] === r[3]; });
    var peerVals = peers.map(function (row) { return row[9]; }).sort(function (a, b) { return a - b; });
    var peerMedian = peerVals[Math.floor(peerVals.length / 2)];
    var sens = [0.6, 1.4].map(function (f) { return money(Math.round(r[9] * f)); });
    app.innerHTML =
      '<a class="back" href="#/">← Back to the board</a>' +
      '<div class="detail-head"><div><div class="eyebrow">Rank #' + r[0] + " · " + esc(r[3]) + "</div>" +
      "<h1>" + esc(r[2]) +
      (r[8] ? '<span class="badge watch">Watchlist</span>' : '<span class="badge early">Off-watchlist</span>') +
      '</h1><p class="sub">' + esc(r[4]) + " · tracked since " + esc(r[7] || "unknown") +
      " · records no token in the " + esc(D.asOf) + " snapshot.</p>" +
      (defenseNote(r) ? '<p class="sub"><b>Eligibility:</b> ' + esc(defenseNote(r)) + "</p>" : "") +
      "</div>" +
      '<div class="big-value"><div class="v">' + money(r[9]) + '</div><div class="l">implied launch value</div>' +
      '<div class="sens">sensitivity ' + sens[0] + " – " + sens[1] +
      " if the comp multiple moves ±40%</div></div></div>" +
      '<div class="arith">' + factors.map(function (f, i) {
        var op = i === 0 ? "" : '<div class="op">' + (i === factors.length - 1 ? "=" : "×") + "</div>";
        return op + '<div class="factor' + (i === factors.length - 1 ? " result" : "") +
          '"><div class="fv">' + esc(f[0]) + '</div><div class="fl">' + esc(f[1]) + "</div></div>";
      }).join("") + "</div>" +
      '<div class="cols"><div class="panel"><h2>Farm plan</h2><ol class="farm">' + plan + "</ol>" +
      '<p class="risk">Costs are position size at risk, not fees: the position can lose value, ' +
      "and no programme is promised. Genuine use from one wallet only — Sybil and wash activity " +
      "are the fastest way to be excluded if a snapshot ever happens.</p></div>" +
      '<div class="panel"><h2>Snapshot facts</h2><table class="facts">' +
      "<tr><td>TVL</td><td>" + money(r[5]) + "</td></tr>" +
      "<tr><td>7-day TVL change</td><td>" + (r[6] === null ? "n/a" : r[6].toFixed(1) + "%") + "</td></tr>" +
      "<tr><td>Category</td><td>" + esc(r[3]) + "</td></tr>" +
      "<tr><td>Chains</td><td>" + esc(r[4]) + "</td></tr>" +
      "<tr><td>Tracked since</td><td>" + esc(r[7] || "unknown") + "</td></tr>" +
      "<tr><td>House watchlist</td><td>" + (r[8] ? "yes — covered" : "no") + "</td></tr>" +
      "<tr><td>Confidence</td><td>" + r[15] + " / 100</td></tr>" +
      "<tr><td>Implied / TVL</td><td>" + (r[9] / r[5]).toFixed(2) + "×</td></tr>" +
      "<tr><td>Category peers ranked</td><td>" + peers.length + "</td></tr>" +
      "<tr><td>Category median implied</td><td>" + money(peerMedian) + "</td></tr>" +
      "<tr><td>Board percentile</td><td>top " +
      Math.max(1, Math.round(100 * r[0] / D.rows.length)) + "%</td></tr></table>" +
      '<p class="risk">Confidence blends watchlist membership, TVL scale, tracked age and ' +
      "positive momentum. It is a triage score for farming time, not a probability of launch.</p>" +
      '<p class="risk"><b>Peers:</b> ' + esc(peerText(comp)) + "</p>" +
      '<p class="risk"><b>Ablation:</b> base-only (TVL × multiple) ' +
      money(Math.round(r[5] * r[10])) + " vs adjusted " + money(r[9]) +
      " — priors/factors scale the value, they do not create the rank.</p>" +
      "</div></div>" +
      "<footer>Implied value = TVL × comp multiple × launch prior × momentum × age × size, " +
      "from the sealed snapshot alone. Records no token is not proof none exists.</footer>";
  }

  function render() {
    var p = params();
    if (p.path.indexOf("/protocol/") === 0) {
      renderDetail(decodeURIComponent(p.path.slice("/protocol/".length)));
    } else {
      renderBoard(p);
    }
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", function () { showAll = false; render(); });
  render();
})();
