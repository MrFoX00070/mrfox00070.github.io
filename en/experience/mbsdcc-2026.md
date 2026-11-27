---
layout: writeup
lang: en
section: experience
title: MBSD Cybersecurity Challenges 2026
translation_url: /ja/experience/mbsdcc-2026/
permalink: /en/experience/mbsdcc-2026/
---

Engl. ver 1.0

## 1.Executive summary


The main goal of this challenge is to find as many vulnerabilities in the provided system as you can.  The scope of the challenge was a website ( to run the website I should start the vm workstation ).

## 2.Challenge Description


Attack Surface: HACK STYLING (the website)


Areas what are not included in research  :


1./booking/otp


2. Mailpit

## Attack Surface & Testing Map

[![Testing map]({{ '/assets/writeups/mbsdcc-2026/testing-map.svg' | relative_url }})]({{ '/assets/writeups/mbsdcc-2026/testing-map.svg' | relative_url }})

[View full-size map]({{ '/assets/writeups/mbsdcc-2026/testing-map.svg' | relative_url }})

Red: confirmed findings / Blue: unconfirmed or unsuccessful tests / Gray: observations and scope exclusions

## 3.Initial Reconnaissance

### 3.1 Opened port discovery

```text
Nmap -sV -sC -p-  ip_address_of_vm 
Response 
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
gobuster dir -u ip_address_of_vm  -w /usr/share/wordlists/dirbuster/directory-list-lowercase-2.3-small.txt -x php
Response 
===============================================================
Gobuster v3.8.2
by OJ Reeves (@TheColonial) & Christian Mehlmauer (@firefart)
===============================================================
[+] Url:                     http://ip_address_of_vm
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
uploads              (Status: 301) [Size: 358] [--> http://ip_address_of_vm/uploads/]
admin                (Status: 302) [Size: 0] [--> /admin/login]
src                  (Status: 403) [Size: 319]
logout               (Status: 302) [Size: 0] [--> /login?redirect=%2Fmypage]
vendor               (Status: 301) [Size: 357] [--> http://ip_address_of_vm/vendor/]
views                (Status: 403) [Size: 319]
venues               (Status: 200) [Size: 13619]
forgot-password      (Status: 200) [Size: 6833]
mypage               (Status: 302) [Size: 0] [--> /login?redirect=%2Fmypage]
```

## 4.Failed Attempts

### 4.1 Reverse engineering




![Disk partition inspection]({{ '/assets/writeups/mbsdcc-2026/screenshots/reverse-engineering-disk.jpg' | relative_url }})

![VM mount attempt]({{ '/assets/writeups/mbsdcc-2026/screenshots/reverse-engineering-mount.jpg' | relative_url }})

The system was encrypted with 2 LUKS keys.

## 5.Vulnerability Discovery


Main tools used

- Burp Suite（Proxy、Repeater、Intruder）
- OWASP ZAP
- Gobuster
- ffuf
- Nmap
- Hydra
### 5.1 IDOR


The IDOR vulnerability was found by simply changing id in the url link. I also tried it in Burp Suite in Repeater mode.


CVSS score : Medium 6.9


CWE: CWE-862 and CWE-639

#### 5.1.1 Support (お問い合わせ）


Scope:


/contact


/contact/detail?id=（contact ID）


Explanation:


Unauthenticated users can access private information. Name, email address, and attached files. This information potentially  can be used by a third party person for phishing mails.




![Contact details]({{ '/assets/writeups/mbsdcc-2026/screenshots/contact-detail.jpg' | relative_url }})

![Unauthenticated HTTP response]({{ '/assets/writeups/mbsdcc-2026/screenshots/contact-response.jpg' | relative_url }})

How to fix:


Check the users id ,and his privilege before showing the support forum.Only person who wrote it ,support team,admin  should be able to see his chats with support team .

#### 5.1.2  The receipt information


Scope:


/booking/history/receipt?id=


Explanation and how to fix :


The solution are the same as written above



![Receipt 2]({{ '/assets/writeups/mbsdcc-2026/screenshots/receipt-2.jpg' | relative_url }})

![Receipt 7]({{ '/assets/writeups/mbsdcc-2026/screenshots/receipt-7.jpg' | relative_url }})

### 5.2 XSS


Scope :


POST /reviews/edit（body parameter）


GET     /venues/detail?id=1


CVSS score : Medium 5.3


CWE : CWE-79




![Review input]({{ '/assets/writeups/mbsdcc-2026/screenshots/xss-review.jpg' | relative_url }})

![JavaScript console output]({{ '/assets/writeups/mbsdcc-2026/screenshots/xss-console.jpg' | relative_url }})

Explanation:


A Stored Cross-Site Scripting (Stored XSS) vulnerability was found in the review feature. A test account (ffff) saved a review containing a malicious `<img>` tag with an onerror event. When another user (www) or an unauthenticated visitor (tested on Edge InPrivate and Firefox) views the facility details page, the injected JavaScript executes automatically, outputting "MBSD_XSS_WORKS_I_GUESS" in the browser console. This confirms that arbitrary scripts can run in the browsers of any user who views the affected page.


How  to  fix :

- Convert special characters into &lt; and &gt;.
- Use Sanitization
### 5.3 Admin page


Scope:


POST /admin/login


CVSS : High 8.8


CWE  :  -


Explanation:


Using information from Mailpit, I generated a custom wordlist of around 2,500 passwords. By using Burp Suite Intruder, I successfully logged into the admin dashboard.


As an admin, I was able to access users' personal information and booking history, delete a test review and reply to support messages.




![Successful admin login response]({{ '/assets/writeups/mbsdcc-2026/screenshots/admin-login.jpg' | relative_url }})

![Admin dashboard]({{ '/assets/writeups/mbsdcc-2026/screenshots/admin-dashboard.jpg' | relative_url }})

How to fix:

- Use stronger passwords.
- Implement rate limiting and MFA.
### 5.4 Rating Manipulation


Scope:


POST /reviews/edit（rating parameter）


CVSS : Medium 6.9


CWE : CWE-1284


Explanation:


By changing the rating parameter in Burp Suite Repeater to 5000000 or -5000000, I was able to manipulate the average rating of the facility.




![Positive rating manipulation]({{ '/assets/writeups/mbsdcc-2026/screenshots/rating-positive.jpg' | relative_url }})

![Negative rating manipulation]({{ '/assets/writeups/mbsdcc-2026/screenshots/rating-negative.jpg' | relative_url }})

How to fix:

- Validate the rating parameter on the server side.
- Accept only values between 1 and 5.
## 6.Timeline


13.10       — Initial reconnaissance.


13–28.10 — Vulnerability discovery and testing.


29–30.10 — Additional verification and report preparation.


30.10 	    — Report finalized.

