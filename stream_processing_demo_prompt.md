# Stream Processing Demo -- Real-Time Ecommerce Event Pipeline

## Overview

Build a simple interactive demo application that visually demonstrates
**stream processing concepts** for a university lecture on **Big Data
Mining Techniques and Implementation**.

The demo should simulate a **real-time ecommerce user journey** and show
how user interactions generate **streaming events** that are processed
in real time.

The application should present **two synchronized views**:

1.  **Ecommerce Demo Interface (User View)**
2.  **Live Event Stream Log (Streaming System View)**

When the user interacts with the ecommerce interface, events should
immediately appear in the event log and update system signals such as
recommendations.

This demo should help students visually understand:

-   Event generation
-   Event streams
-   Real-time processing
-   Feature updates
-   Recommendation updates
-   Windowed metrics

------------------------------------------------------------------------

# High-Level Concept

The demo represents a simplified streaming pipeline:

User Interface (Ecommerce App) ↓ Event Generator ↓ Stream Processor
(Simulated) ↓ Feature Store (In Memory) ↓ Recommendation Engine ↓ UI
Updates + Event Log

This simulates how systems like Amazon or Netflix process events in real
time.

------------------------------------------------------------------------

# Core Requirements

## Two Visible Panels

### Panel 1 -- Ecommerce Demo UI

This represents a simplified ecommerce website.

The user can perform actions such as:

-   View product
-   Search product
-   Add item to cart
-   Checkout

Each action generates an event.

### Panel 2 -- Streaming Event Log

This simulates a Kafka-style event stream.

Events should appear in real time as the user interacts with the UI.

Example log entry:

10:02:11 EVENT: product_view user_id: 102 product: running_shoes

The log should automatically scroll as events are added.

------------------------------------------------------------------------

# UI Layout

Use a two-column layout.

Left side = Ecommerce Interface\
Right side = Streaming Event Log

Example layout:

Ecommerce Demo - View Running Shoes - View Laptop - View Headphones

Search - Search Gaming Laptop

Cart - Add to Cart - Checkout

Recommended Products - Gaming Laptop Pro - Wireless Headphones

Streaming Event Log 10:03:11 EVENT: product_view product: running_shoes

10:03:11 EVENT: feature_update category_interest: footwear

10:03:12 EVENT: recommendation_update top_product: running_shoes_pro

------------------------------------------------------------------------

# Event Types

### Product View

EVENT: product_view product: running_shoes

### Search Query

EVENT: search_query query: gaming laptop

### Add to Cart

EVENT: add_to_cart product: gaming laptop

### Checkout

EVENT: purchase product: gaming laptop

### Feature Update

EVENT: feature_update interest_category: electronics

### Recommendation Update

EVENT: recommendation_update top_product: gaming_laptop_pro

------------------------------------------------------------------------

# Real-Time Processing Logic

Example Flow

User clicks View Laptop

System produces

EVENT: product_view product: laptop

Stream processor updates feature

EVENT: feature_update interest_category: electronics

Recommendation engine recalculates

EVENT: recommendation_update top_product: gaming_laptop_pro

The recommended products UI should update accordingly.

------------------------------------------------------------------------

# Feature Store (In Memory)

Maintain a simple in-memory user profile with signals such as:

recent_product_views\
recent_searches\
cart_items\
interest_category

These features influence recommendation output.

------------------------------------------------------------------------

# Recommendation Logic

Example rule-based ranking system:

if interest_category == electronics → recommend gaming laptop\
if interest_category == footwear → recommend running shoes\
if recent_search contains laptop → recommend laptop accessories

The goal is demonstration, not ML accuracy.

------------------------------------------------------------------------

# Windowed Metric (Optional but Recommended)

Trending Products (Last 30 seconds)

1.  Gaming Laptop
2.  Running Shoes
3.  Headphones

Use timestamps to compute counts within the window.

------------------------------------------------------------------------

# Event Rate Counter (Optional)

Events processed

Last 10 seconds: 23\
Total events: 182

------------------------------------------------------------------------

# Late Event Simulation (Optional)

LATE EVENT DETECTED

event_time: 10:02:03\
processing_time: 10:02:08

Demonstrates event time vs processing time.

------------------------------------------------------------------------

# Technology Suggestions

Recommended stack:

Python + Streamlit

Requirements:

-   Runs locally
-   No external infrastructure
-   No Kafka dependency
-   All logic simulated in memory

------------------------------------------------------------------------

# UX Requirements

The demo must feel responsive and interactive.

Important behaviors:

-   Event log updates instantly
-   UI recommendations change dynamically
-   Log timestamps update in real time
-   Event log auto-scrolls

------------------------------------------------------------------------

# Code Design Goals

Prioritize:

-   clarity
-   readability
-   minimal dependencies
-   easy local execution

Avoid complex distributed frameworks.

Purpose is visual teaching demonstration.

------------------------------------------------------------------------

# Success Criteria

Lecturer can demonstrate:

1.  Click product
2.  Event appears in stream
3.  Feature updates
4.  Recommendation updates

Concept illustrated:

User Action ↓ Event Generated ↓ Stream Processing ↓ Feature Update ↓
Recommendation Update

------------------------------------------------------------------------

# Optional Future Extensions

-   Multiple simulated users
-   Animated event pipeline visualization
-   Real-time charts for events
-   Simulated Kafka topic view

------------------------------------------------------------------------

# End Goal

The demo should visually explain stream processing concepts clearly
during a live lecture.
