from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
import httpx
from config import settings

router = APIRouter(prefix="/gitlab", tags=["gitlab"])


class ImportIssueRequest(BaseModel):
    issue_url: str


class ValidateTokenRequest(BaseModel):
    token: str


@router.post("/import-issue")
async def import_issue(request: ImportIssueRequest):
    """
    Import an issue from GitLab and return parsed data
    Example URL: https://gitlab.com/group/project/-/issues/123
    """
    try:
        # Parse GitLab URL
        parts = request.issue_url.split("/")
        if "gitlab.com" not in request.issue_url:
            raise HTTPException(status_code=400, detail="Invalid GitLab URL")

        # Extract project path and issue number
        # Format: https://gitlab.com/group/project/-/issues/123
        project_index = parts.index("gitlab.com") + 1
        issues_index = parts.index("issues")
        issue_number = parts[issues_index + 1]

        # Build project path
        project_path = "/".join(parts[project_index:issues_index - 1])

        # Fetch issue from GitLab API
        async with httpx.AsyncClient() as client:
            # URL encode the project path
            encoded_project = project_path.replace("/", "%2F")
            api_url = f"{settings.gitlab_api_url}/projects/{encoded_project}/issues/{issue_number}"

            response = await client.get(api_url)

            if response.status_code != 200:
                raise HTTPException(
                    status_code=response.status_code,
                    detail="Failed to fetch issue from GitLab"
                )

            issue_data = response.json()

            # Parse and return formatted data
            return {
                "title": issue_data.get("title", ""),
                "description": issue_data.get("description", ""),
                "tags": issue_data.get("labels", []),
                "priority": parse_priority_from_labels(issue_data.get("labels", [])),
                "gitlabIssueId": issue_data.get("iid"),
                "gitlabIssueUrl": request.issue_url,
            }

    except ValueError as e:
        raise HTTPException(status_code=400, detail=f"Invalid GitLab URL format: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error importing issue: {str(e)}")


@router.post("/validate-token")
async def validate_token(request: ValidateTokenRequest):
    """
    Validate a GitLab personal access token
    """
    try:
        async with httpx.AsyncClient() as client:
            headers = {"PRIVATE-TOKEN": request.token}
            response = await client.get(
                f"{settings.gitlab_api_url}/user",
                headers=headers
            )

            return {"valid": response.status_code == 200}

    except Exception:
        return {"valid": False}


def parse_priority_from_labels(labels: List[str]) -> str:
    """
    Extract priority from GitLab labels
    """
    labels_lower = [label.lower() for label in labels]

    if any(word in labels_lower for word in ["critical", "blocker", "urgent"]):
        return "critical"
    elif any(word in labels_lower for word in ["high", "important"]):
        return "high"
    elif any(word in labels_lower for word in ["low", "minor"]):
        return "low"
    else:
        return "medium"
