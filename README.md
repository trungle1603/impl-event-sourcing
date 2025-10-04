# Project Architecture & Workflow Guide

## Overview

This project is built with **NestJS** and follows **Domain-Driven Design (DDD)**, **Clean Architecture**, and implements **Event Sourcing** and **CQRS** patterns. The goal is to create a scalable, maintainable, and testable backend system.

## Key Concepts

- **Domain-Driven Design (DDD):** Business logic is organized into domain models, value objects, and aggregates.
- **Clean Architecture:** Separation of concerns into layers: Application, Domain, Infrastructure, and Presentation.
- **Event Sourcing:** State changes are stored as a sequence of events, not just as current state.
- **CQRS (Command Query Responsibility Segregation):** Commands mutate state, queries read state, handled by separate objects.

## Folder Structure

- `src/`
  - `main.ts` / `app.module.ts`: Application entry point and root module.
  - `account/`
    - `application/`: Use cases, command/query handlers, service, ports (interfaces).
    - `domain/`: Domain models, aggregates, value objects, read models.
    - `infrastructure/`
      - `persistence`: repositories, mappers
      - `caching`: redis
      - `logging`: loggers specific
      - `messaging`: consumers, producers
      - `security`: crypto, jwt adapter
      - `monitoring`: metrics/tracing
      - `external`: payment (stripe, paypal,...), storage (s3,...), notification (sms, push...)
    - `presenters/`:
      - `http`:
        - `controllers`: v1, v2
        - `dtos`
        - `filters`
      - `cli`
      - `grpc`
      - `graphql`

  - `config/`: Database and other configuration.
  - `event-store/`: Event store module, service, and constants.

## Workflow

1. **Command Handling (Write Side):**
   - Controller receives a request (e.g., create account).
   - Controller calls `AccountService`, which dispatches a command via `CommandBus`.
   - Command handler creates domain aggregate, applies events, persists to event store and database.

2. **Event Sourcing:**
   - Events (e.g., `AccountCreatedEvent`) are stored in the event store.
   - Aggregates are rebuilt from event history.

3. **Query Handling (Read Side):**
   - Controller receives a query request (e.g., get account by ID).
   - Service dispatches query via `QueryBus`.
   - Query handler fetches read model from database.

4. **Persistence:**
   - Uses TypeORM with MariaDB for storing read models and event streams.

## How to Extend

- **Add a new feature:**
  - Define domain model and value objects in `domain/`.
  - Create commands, events, and handlers in `application/`.
  - Implement persistence in `infrastructure/`.
  - Expose via controller in `presenters/`.
