from fastapi import APIRouter
from eval.runner import run_evaluation_suite_async

router = APIRouter(tags=["AI Evaluation & Benchmarking"])

@router.get("/api/v1/eval/report")
async def get_evaluation_report():
    """
    Executes the offline/online evaluation harness across golden dataset test cases.
    Returns grounding, accuracy, and latency benchmarks.
    """
    return await run_evaluation_suite_async()

@router.post("/api/v1/eval/run")
async def trigger_evaluation_run():
    """Triggers an evaluation run."""
    return await run_evaluation_suite_async()
