# AGRO-GSC: AN ADVANCED AGRO-TECH PLATFORM FOR AUTOMATED CROP DISEASE DETECTION AND REAL-TIME MARKET ANALYTICS

---

<div align="center">

## PROJECT PROPOSAL

**Submitted in Partial Fulfillment of the Requirements for the Course**
**Software Development Project – II (SDP-02)**

---

### SUBMITTED BY

| Name | Student ID |
|---|---|
| Md. Tahmidul Alam Ahad | 230241121 |
| Abdur Rahman | 230241117 |
| Md. Saiful Islam Fahim | 230241122 |
| M. Tawsif Hossain | 230241120 |
| SM. Sayem | 230241127 |

---

### SUPERVISED BY

**MD. ASADUZZAMAN**
Lecturer
Department of Computer Science & Engineering
BGC Trust University Bangladesh

---

### DEPARTMENT OF COMPUTER SCIENCE & ENGINEERING
### BGC TRUST UNIVERSITY BANGLADESH

**Date of Submission:** February 23, 2026

</div>

---

## TABLE OF CONTENTS

| Section | Content | Page |
|---|---|---|
| 1 | Project Overview | 03 |
| 2 | Background & Motivation | 04 |
| 3 | Core Features | 05 |
| 4 | Technology Stack | 06 |
| 5 | System Architecture | 07 |
| 6 | Why Suitable for SDP-02 | 08 |
| 7 | Development Plan | 09 |
| 8 | Expected Outcomes | 10 |

---

## 1. Project Overview

**Project Title:** AGRO-GSC: An Advanced AGRO-TECH Platform for Automated Crop Disease Detection & Real-Time Market Analytics

**Base Project:** Grameen Service Connect (GSC) — SDP-01

**Target Platform:** SDP-02

**Primary Language & Framework:** Python & Django

**Target Users:** Rural farmers, Agricultural experts, Community Hub operators

---

For SDP-02, the team proposes to evolve and significantly upgrade the SDP-01 "Village to City" Grameen Service Connect (GSC) model into a specialized Agro-Tech platform. While the SDP-01 system established a general-purpose human-mediated service connection between rural and urban communities, the proposed SDP-02 platform will narrow its focus to the agricultural sector, introducing intelligent automation and real-time data analytics to directly address two of the most pressing challenges faced by Bangladeshi farmers: **crop disease** and **market price volatility**.

The platform, named **AGRO-GSC**, will enable farmers to detect crop diseases through AI-powered image analysis and access real-time wholesale and retail price data from major city markets — transforming the GSC foundation into a high-impact agricultural intelligence system.

---

## 2. Background & Motivation

Agriculture is the backbone of Bangladesh's economy, employing over 40% of the national workforce and contributing approximately 12.9% to the national GDP. Despite these numbers, the agricultural sector suffers significantly from two systemic challenges:

### 2.1 Crop Disease Losses

Five major crop diseases — rice blast, rice tungro, wheat blast, jute stem rot, and powdery mildew — account for yield losses of up to **62% annually**. Diseases like potato late blight (*Phytophthora infestans*) can destroy an entire field within 48 hours if not detected and treated promptly. Farmers often rely on guesswork or word-of-mouth advice, leading to delayed treatment, indiscriminate pesticide use, and devastating economic losses.

### 2.2 Market Price Information Asymmetry

Farmers frequently sell their produce at exploitatively low prices at local markets because they have no visibility into real-time wholesale prices in major city markets such as Dhaka, Chattogram, or Sylhet. Business intermediaries exploit this information gap, capturing the majority of profit while farmers bear the production costs and risks.

### 2.3 The Digital Opportunity

Bangladesh has achieved a mobile cellular penetration rate of over **108.5%**, yet only **7.2%** of rural households actively use smartphones for agricultural advisory or information services. The GSC model demonstrated that connecting rural farmers to digital services through community hubs is viable. AGRO-GSC builds upon this foundation by injecting intelligent, automated services into the platform — reducing dependency on human intermediaries for core tasks.

---

## 3. Core Features

The AGRO-GSC platform is designed around four primary pillars of functionality:

### 3.1 AI-Powered Crop Disease Detection

> *Farmers upload images of their affected crops. A Convolutional Neural Network (CNN) model — trained on a comprehensive plant disease dataset — analyzes the image and returns the identified disease name, severity level, and recommended treatment solution.*

- Farmers or hub operators capture an image of the affected crop using a smartphone camera.
- The image is uploaded to the AGRO-GSC platform via a simple, icon-driven interface.
- A trained CNN model (TensorFlow/Keras) performs inference and returns:
  - **Disease Name** (e.g., "Rice Blast," "Potato Late Blight")
  - **Severity Level** (Mild / Moderate / Severe)
  - **Recommended Solution** (organic treatment, chemical application, quarantine advice)
- Results are displayed in both Bangla and English.

### 3.2 Real-Time Market Price Analytics

> *A web scraping and API integration layer continuously fetches daily crop prices from major city markets, presenting farmers with live, actionable market intelligence.*

- Price data is sourced from the **Department of Agricultural Marketing (DAM)** portal and other public price boards.
- Data is scraped using Python libraries (BeautifulSoup / Scrapy) and updated daily.
- A visual dashboard displays:
  - Wholesale and retail prices per crop per market.
  - Price trend indicators (rising / falling).
  - City-wise market comparisons.
- Farmers can make informed decisions about when and where to sell their produce.

### 3.3 Expert Consultation (AI Fallback)

> *When the AI model cannot produce a confident diagnosis, the request is automatically escalated to a qualified agricultural expert via a real-time communication channel.*

- If the CNN model's confidence score falls below a defined threshold (e.g., < 70%), the system automatically forwards the request to the **Expert Consultation Queue**.
- Agricultural experts log into the platform via their own dashboard and respond to pending requests.
- Real-time communication is enabled through **Django Channels** (WebSocket-based), allowing:
  - Live text-based chat between the farmer and expert.
  - Shared image review.
  - Expert-approved treatment recommendations logged for future reference.

### 3.4 Multilingual Dashboard

> *The entire platform is available in both Bangla and English, ensuring accessibility for a diverse range of users regardless of their education level.*

- A language toggle switch on the main navigation bar switches all UI text between **Bengali (বাংলা)** and **English**.
- Icon-first design principles are used to reduce dependence on text, making the platform functional even for users with limited literacy.

---

## 4. Technology Stack

The following technologies have been selected for their robustness, community support, and suitability for AI integration and web development in the Bangladeshi context:

| Layer | Technology | Purpose |
|---|---|---|
| **Backend Framework** | Django & Django REST Framework (DRF) | Core application logic, API endpoints, user authentication, admin panel |
| **AI/ML Model** | TensorFlow / Keras | CNN model training and inference for crop disease classification |
| **Image Processing** | OpenCV | Preprocessing uploaded images before model inference |
| **Database** | MySQL / PostgreSQL | Relational data storage for users, requests, prices, and predictions |
| **Data Collection** | BeautifulSoup / Scrapy | Web scraping market price data from DAM and other sources |
| **Real-time Communication** | Django Channels (WebSocket) | Real-time expert consultation chat |
| **Frontend** | Django Templates + Tailwind CSS / Bootstrap | Responsive UI with bilingual support |
| **Deployment** | Gunicorn + Nginx (Linux VPS) | Production-ready web server setup |

---

## 5. System Architecture

The AGRO-GSC platform follows a **Three-Tier Architecture** with an additional asynchronous AI and communication layer:

```
┌────────────────────────────────────────────────────┐
│                  PRESENTATION TIER                 │
│     Django Templates + Tailwind CSS + Bootstrap    │
│      (Farmer Dashboard / Expert Console / Admin)   │
└────────────────────┬───────────────────────────────┘
                     │  HTTP / WebSocket
┌────────────────────▼───────────────────────────────┐
│                 APPLICATION TIER                   │
│                                                    │
│   ┌──────────────────┐   ┌───────────────────┐     │
│   │  Django REST API  │   │  Django Channels  │     │
│   │  (Core Logic /   │   │  (Real-time Chat  │     │
│   │  AI Integration) │   │   via WebSocket)  │     │
│   └────────┬─────────┘   └─────────┬─────────┘     │
│            │                       │                │
│   ┌────────▼─────────┐             │                │
│   │  TensorFlow/Keras│             │                │
│   │  CNN Model +     │             │                │
│   │  OpenCV Pipeline │             │                │
│   └────────┬─────────┘             │                │
│            │      ┌────────────────▼──────┐         │
│            │      │   Scrapy / BS4        │         │
│            │      │  (Market Price Feed)  │         │
│            │      └───────────────────────┘         │
└────────────┼───────────────────────────────────────┘
             │
┌────────────▼───────────────────────────────────────┐
│                    DATA TIER                       │
│           MySQL / PostgreSQL Database              │
│   (Users, Crops, Diseases, Prices, Chat Logs)      │
└────────────────────────────────────────────────────┘
```

### Key Data Flow

1. **Farmer** → uploads crop image via web interface.
2. **Django API** → receives image → preprocesses with OpenCV → runs CNN inference.
3. **TensorFlow Model** → classifies disease → returns label, confidence, and treatment.
4. **If confidence < threshold** → request is forwarded to **Expert Queue**.
5. **Django Channels** → facilitates real-time WebSocket chat between farmer and expert.
6. **Scrapy Scheduler** → runs daily to update crop market prices from DAM portal.
7. **Dashboard** → displays AI results, expert advice, and live market prices.

---

## 6. Why AGRO-GSC is Suitable for SDP-02

AGRO-GSC represents a natural, meaningful, and technically ambitious evolution from the SDP-01 base project:

### 6.1 Demonstrates Advanced Logic & AI Integration

The core of the platform — CNN-based image recognition using TensorFlow/Keras — goes well beyond the scope of a standard web development project. It demonstrates the ability to:
- Source, curate, and preprocess a real-world machine learning dataset.
- Design, train, and evaluate a Convolutional Neural Network.
- Deploy a trained ML model as a production API endpoint within Django.

### 6.2 Maintains Continuity from SDP-01

The AGRO-GSC project directly builds upon the Grameen Service Connect infrastructure developed in SDP-01. The user roles (Seekers, Volunteers, Administrators), the community hub model, and the general request-response workflow are preserved and extended — demonstrating iterative, professional software development practices.

### 6.3 High Real-World Impact in the Bangladeshi Context

The platform directly addresses two nationally significant problems — crop disease and market price exploitation — that affect millions of Bangladeshi farmers. This grounds the project in a real-world socio-economic problem domain, making it highly relevant, defensible, and impactful.

### 6.4 Covers Key SDP-02 Competencies

| SDP-02 Competency | AGRO-GSC Coverage |
|---|---|
| Advanced Backend Development | Django REST Framework with JWT authentication, role-based access |
| Machine Learning Integration | TensorFlow/Keras CNN model integrated as a Django API |
| Real-time Communication | Django Channels with WebSocket protocol |
| Database Design | Normalized relational schema (MySQL/PostgreSQL) |
| External API/Scraping | BeautifulSoup/Scrapy for live market price data |
| UI/UX Development | Responsive, bilingual Django Templates with Tailwind CSS |

---

## 7. Development Plan

The project will follow the **Agile Scrum Framework**, divided into 4 primary phases across a 12-week semester:

### Phase 1: Dataset Collection & Model Training (Weeks 1–4)

| Week | Task |
|---|---|
| Week 1 | Define target crop disease categories; identify and download the Plant Village dataset from Kaggle (covers rice, potato, wheat, corn, tomato diseases). |
| Week 2 | Perform dataset augmentation (rotation, flipping, brightness adjustments) using OpenCV to increase training diversity. |
| Week 3 | Design and train the CNN architecture using TensorFlow/Keras; benchmark accuracy against the validation set. |
| Week 4 | Fine-tune model, export as `.h5` / SavedModel format; set accuracy target of ≥ 85% on local validation set. |

### Phase 2: Django Backend Integration (Weeks 3–7)

| Week | Task |
|---|---|
| Week 3 | Set up Django project with DRF; design relational database schema for users, crops, diseases, market prices, and chat. |
| Week 4–5 | Integrate the trained TensorFlow model into Django via a REST API endpoint; implement OpenCV preprocessing pipeline. |
| Week 6 | Implement JWT-based user authentication and role-based access control (Farmer / Expert / Admin). |
| Week 7 | Build the expert consultation queue logic and automatic triage (AI confidence threshold routing). |

### Phase 3: Market Price Scraper & Real-time Chat (Weeks 6–9)

| Week | Task |
|---|---|
| Week 6 | Develop the BeautifulSoup/Scrapy-based web scraper to extract daily prices from the DAM portal. |
| Week 7 | Build a Django management command and Celery periodic task to run the scraper daily at 08:30 AM. |
| Week 8 | Implement Django Channels WebSocket consumer for real-time expert consultation chat. |
| Week 9 | Integrate the chat interface with the expert console and farmer dashboard; test concurrent connections. |

### Phase 4: Frontend, Testing & Deployment (Weeks 9–12)

| Week | Task |
|---|---|
| Week 9–10 | Build responsive bilingual (Bangla / English) frontend using Django Templates and Tailwind CSS. |
| Week 10 | Implement i18n string switching and icon-first UI for low-literacy users. |
| Week 11 | Conduct unit testing, integration testing, and user acceptance testing (UAT) with simulated farmer personas. |
| Week 12 | Deploy on a Linux VPS using Gunicorn + Nginx; configure SSL; prepare final project documentation and presentation. |

### Schedule Summary — Gantt View

```
WEEK     1   2   3   4   5   6   7   8   9  10  11  12
─────────────────────────────────────────────────────────
Dataset & CNN Training  [====|====|====|====]
Django Backend              [====|====|====|====|====]
Scraper & Celery                     [====|====]
Django Channels WebSocket                 [====|====]
Frontend (Templates + i18n)                    [====|====]
Testing (Unit / UAT)                                [====|====]
Deployment & Documentation                           [====|====]
```

---

## 8. Expected Outcomes

Upon successful completion of SDP-02, the AGRO-GSC platform is expected to deliver the following:

### 8.1 Functional Deliverables

| # | Deliverable | Description |
|---|---|---|
| 1 | Trained CNN Model | A TensorFlow/Keras model capable of classifying major crop diseases with ≥ 85% accuracy on the validation set. |
| 2 | Django REST Backend | A fully functional API server handling authentication, disease detection, expert routing, and market data. |
| 3 | Market Price Feed | A live, daily-updated price board sourced from the DAM portal for major city markets. |
| 4 | Expert Consultation Module | A real-time WebSocket-based chat system connecting farmers with agricultural experts. |
| 5 | Bilingual Web Interface | A responsive, icon-first frontend supporting both Bangla and English. |
| 6 | Deployed Application | A live deployment accessible via web browser from any device. |

### 8.2 Measurable Impact Targets

| KPI | Target |
|---|---|
| CNN Disease Detection Accuracy | ≥ 85% on validation dataset |
| AI Inference Response Time | ≤ 5 seconds per image upload |
| Market Price Update Frequency | Daily (automated via Celery) |
| Page Load Time (LCP) | ≤ 3 seconds under standard 4G conditions |
| Expert Chat Latency | ≤ 500ms message delivery via WebSocket |
| UI Task Completion Rate | ≥ 80% in UAT with simulated low-literacy users |

### 8.3 Societal Impact

- Reduces time-to-treatment for crop diseases from days (relying on physical extension officers) to **under 5 seconds** (AI diagnosis).
- Empowers farmers with real-time market intelligence, reducing price exploitation by intermediaries.
- Creates a scalable digital model replicable across agricultural regions of Bangladesh.
- Establishes a foundation for future integration with government portals (e.g., DAE, DAM) under the "Smart Bangladesh 2041" vision.

---

*End of Project Proposal*

---

**Department of Computer Science & Engineering**
**BGC Trust University Bangladesh**
**February 23, 2026**
