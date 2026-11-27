---
layout: writeup
lang: ja
section: experience
title: MBSD Cybersecurity Challenges 2026
translation_url: /en/experience/mbsdcc-2026/
permalink: /ja/experience/mbsdcc-2026/
---
## １．エグゼクティブサマリー


このチャレンジで、ウェブサイトの脆弱性診断でした。本診断では主要な報告対象として6件の問題を確認した。内訳はCVSS v4.0に基づくHighが1件、Mediumが4件、定性的なLowが1件である。特に、管理者ログインへの辞書攻撃による管理者権限取得、問い合わせ情報の無認証閲覧、他利用者の領収書閲覧、口コミにおける保存型XSSを優先的に修正する必要がある。

## ２．チャレンジの説明


脆弱性診断のスコープ：　HACK STYLING(ウェブサイト)


脆弱性診断対象外：


1./booking/otp


2. Mailpit

## 攻撃対象・検証マップ

[![検証マップ]({{ '/assets/writeups/mbsdcc-2026/testing-map-ja.svg' | relative_url }})]({{ '/assets/writeups/mbsdcc-2026/testing-map-ja.svg' | relative_url }})

[拡大表示]({{ '/assets/writeups/mbsdcc-2026/testing-map-ja.svg' | relative_url }})

赤：確認済みの脆弱性 ／ 青：未実証・失敗した検証 ／ 灰：観測・対象外

## ３．初期調査

### 3.1 ポート探索

```text
Nmap -sV -sC -p-  ゲスト＿OS＿IP 
コマンド結果 
Nmap scan report for ip_address_of_vm 
Host is up (0.0026s latency).
Not shown: 65533 filtered tcp ports (no-response)
PORT     STATE SERVICE VERSION
80/tcp   open  http    Apache httpd 2.4.68 ((Debian))
|_http-title: HACK STYLING
|_http-server-header: Apache/2.4.68 (Debian)
| http-cookie-flags: 
|   /: 
|     PHPSESSID: 
|_      httponly flag not set
8025/tcp open  http    Golang net/http server (Go-IPFS json-rpc or InfluxDB API)
|_http-title: Mailpit
```

### 3.2 Discover hidden directories

```text
gobuster dir -u ゲスト＿OS＿IP  -w /usr/share/wordlists/dirbuster/directory-list-lowercase-2.3-small.txt -x php
コマンド結果 
===============================================================
Gobuster v3.8.2
by OJ Reeves (@TheColonial) & Christian Mehlmauer (@firefart)
===============================================================
[+] Url:                     http://ゲスト＿OS＿IP
[+] Method:                  GET
[+] Threads:                 10
[+] Wordlist:                /usr/share/wordlists/dirbuster/directory-list-2.3-medium.txt
[+] Negative Status codes:   404
[+] User Agent:              gobuster/3.8.2
[+] Extensions:              php
[+] Timeout:                 10s
===============================================================
Starting gobuster in directory enumeration mode
===============================================================
contact              (Status: 200) [Size: 7756]
privacy              (Status: 200) [Size: 8389]
login                (Status: 200) [Size: 7034]
register             (Status: 200) [Size: 7250]
about                (Status: 200) [Size: 16278]
terms                (Status: 200) [Size: 6884]
uploads              (Status: 301) [Size: 358] [--> http://ゲスト＿OS＿IP/uploads/]
admin                (Status: 302) [Size: 0] [--> /admin/login]
src                  (Status: 403) [Size: 319]
logout               (Status: 302) [Size: 0] [--> /login?redirect=%2Fmypage]
vendor               (Status: 301) [Size: 357] [--> http://ゲスト＿OS＿IP/vendor/]
views                (Status: 403) [Size: 319]
venues               (Status: 200) [Size: 13619]
forgot-password      (Status: 200) [Size: 6833]
mypage               (Status: 302) [Size: 0] [--> /login?redirect=%2Fmypage]
```

## ４．成功しなかった試し

### ４．１　リバースエンジニアリング


MBSD提供したＶＭのOVAをKaliにマウントし、展開した所、ファイルがLUKSの暗号されていると分かりました。



![ディスクのパーティション調査]({{ '/assets/writeups/mbsdcc-2026/screenshots/reverse-engineering-disk.jpg' | relative_url }})

![VMのマウント]({{ '/assets/writeups/mbsdcc-2026/screenshots/reverse-engineering-mount.jpg' | relative_url }})

## ５．脆弱性診断


使用したツール：

- Burp Suite（Proxy、Repeater、Intruder）
- OWASP ZAP
- Gobuster v3.8.2
- ffuf
- Nmap
- Hydra
### ５．１ IDOR


CVSS スコア : Medium 6.9


CWE: CWE-862 and CWE-639

#### ５．１．１　お問い合わせ


検出箇所：


/contact


/contact/detail?id=（contact ID）


解説：


認証していない状態でも問い合わせ一覧と問い合わせ詳細にアクセスでき、名前・メールアドレス・件名・本文・送信日時・返信状態等が閲覧できました。この情報が第三者にフィッシングメールに使われる恐れがあります。




![問い合わせ詳細]({{ '/assets/writeups/mbsdcc-2026/screenshots/contact-detail.jpg' | relative_url }})

![未認証でのHTTPレスポンス]({{ '/assets/writeups/mbsdcc-2026/screenshots/contact-response.jpg' | relative_url }})

対策：


問い合わせ詳細と添付ファイルの取得時に、サーバー側で認証と所有者・管理者の権限を確認し、権限のないアクセスを拒否する。IDの変更だけで他者の情報を取得できないようにする。

#### ５．１．２　領収書のアクセス制御不備


検出箇所：


/booking/history/receipt?id=


解説：


ログインしたテストアカウントでGET /booking/history/receipt?id=7とid=2を送信した。同じPHPSESSIDを使ったまま、別々の利用者の領収書を表示できた。


対策：


お問い合わせの対策と同じです。

### ５．２　XSS（クロスサイトスクリプティング）


検出箇所：


POST /reviews/edit（bodyパラメータ）


GET     /venues/detail?id=1


CVSS スコア : Medium 5.3


CWE : CWE-79


解説：


テストアカウントffffから口コミ本文にimg要素のonerrorイベントを含めて保存した。別のテストアカウントwwwで施設詳細を閲覧すると、Consoleに「MBSD_XSS_WORKS_I_GUESS」が出力された。未認証のEdge InPrivateとFirefoxでもJavaScript実行を確認した。


対策：

- 特殊文字を &lt; または　&gt;　に交換する
- サニタイズする
### ５．３　管理者ログイン


検出箇所：


POST /admin/login


CVSS スコア : High 8.8


CWE : 　―


解説：


Mailpitで確認した送信元「HACK STYLING &lt;noreply@hack-styling.test&gt;」を手掛かりに管理者識別子を推測し、パスワード再設定による確認も試みたが成功しなかった。その後、mbsd・hack-styling.test・Adminの文字列を組み合わせた約2,500件の候補リストを外部サービスで生成し、Burp Intruderで試行した。辞書攻撃の保存画像では、Burp Intruderの試行番号38に対しHTTP 302 FoundおよびLocation: /admin/dashboardが記録され、周辺の複数候補はHTTP 403だった。管理者ダッシュボードへの遷移と実際の管理機能の使用も確認した。一方、画像は実行履歴の一部であり、全試行の記録は保存されていない。約400件という総試行回数は検証者の概数で、正確な総数や試行制限の詳細は未確認である。




![管理者ログインの成功レスポンス]({{ '/assets/writeups/mbsdcc-2026/screenshots/admin-login.jpg' | relative_url }})

![管理者ダッシュボード]({{ '/assets/writeups/mbsdcc-2026/screenshots/admin-dashboard.jpg' | relative_url }})

対策：

- 強固なパスワードを使用する。
- ログイン試行回数を制限し、多要素認証（MFA）を導入する。
### ５．４　口コミ評価値の範囲外入力


検出箇所：


POST /reviews/edit（rating）


CVSS スコア : Medium 6.9


CWE : CWE-1284


解説：


口コミ評価は画面上では通常1～5の範囲で扱われるが、HTTPリクエストのratingを5,000,000または-5,000,000へ書き換えると保存され、施設詳細画面の平均評価がそれぞれ1666669.3または-1666664.0の異常な数値になった。ホーム画面への反映も観測した。




![正の評価値の操作]({{ '/assets/writeups/mbsdcc-2026/screenshots/rating-positive-ja.jpg' | relative_url }})

![負の評価値の操作]({{ '/assets/writeups/mbsdcc-2026/screenshots/rating-negative-ja.jpg' | relative_url }})

対策：

- サーバー側でratingの値を検証する。
- 1～5の範囲内の値のみ受け付ける。
## ６．タイムライン


10/13 — 初期調査


10/13～28 — 脆弱性の発見・検証


10/29～30 — 追加検証・報告書作成


10/30 — 報告書完成

