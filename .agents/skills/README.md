# Company Website MVP — Project Skills

This archive contains eight project-specific Agent Skills.

## Install
Copy the `.agents` directory into the root of your Company Website project.
Do not copy these files into your home/global skills directory.

Expected structure:
```text
your-project/
  .agents/
    skills/
      frontend-engineering/SKILL.md
      backend-engineering/SKILL.md
      database-engineering/SKILL.md
      software-architecture/SKILL.md
      cybersecurity-engineering/SKILL.md
      testing-quality-engineering/SKILL.md
      devops-deployment/SKILL.md
      engineering-workflow/SKILL.md
```

## Notes
- These are instruction files, not executable plugins or API integrations.
- They do not consume Gemini tokens merely by being copied into the repository.
- Agent usage can consume model quota when the agent reads or applies them.
- Review the generated files and adapt them if the repository's actual stack differs.
- The Agent should inspect the project's documentation and installed tooling before making changes.
