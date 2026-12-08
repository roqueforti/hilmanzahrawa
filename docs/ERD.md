# Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    profiles ||--o{ profile_skills : has
    skills ||--o{ profile_skills : referenced_by
    profiles ||--o{ experiences : has
    profiles ||--o{ portfolio_projects : has
    profiles ||--|| user_preferences : configures
    profiles ||--o{ job_matches : evaluates
    profiles ||--o{ saved_jobs : bookmarks
    profiles ||--o{ applications : tracks
    profiles ||--o{ notifications : receives

    job_sources ||--o{ source_sync_logs : logs
    job_sources ||--o{ jobs : ingests
    jobs ||--o{ job_skills : tags
    jobs ||--o{ job_matches : scored_by
    jobs ||--o{ saved_jobs : saved_in
    jobs ||--o{ applications : applied_for
    applications ||--o{ application_notes : contains
```
