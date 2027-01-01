from graph import agent
from nodes import generate_response, prepare_visual_prompt


def run_agent(
    user_message: str,
    conversation_history: list = None,
    requirements: dict = None,
    products: list = None,
    phase: str = "complete",
) -> dict:
    requirements = requirements or {}
    initial_state = {
        "user_message": user_message,
        "conversation_history": conversation_history or [],
        "products": products or [],
        "reply": "",
        "requires_clarification": False,
        "trace": requirements.get("trace", []) if phase == "respond" else [],
        "visual_prompt": "",
        "intent": requirements.get("intent", ""),
        "category": requirements.get("category", ""),
        "budget": requirements.get("budget", 0),
        "brand": requirements.get("brand", ""),
        "use_case": requirements.get("use_case", ""),
        "preferences": requirements.get("preferences", []),
    }

    if phase == "respond":
        result = {**initial_state, **generate_response(initial_state)}
        if result["intent"] == "room_visualization":
            result.update(prepare_visual_prompt(result))
    else:
        result = agent.invoke(initial_state)

    return {
        "reply": result["reply"],
        "intent": result["intent"],
        "requires_clarification": result["requires_clarification"],
        "trace": result["trace"],
        "category": result.get("category", ""),
        "budget": result.get("budget", 0),
        "brand": result.get("brand", ""),
        "use_case": result.get("use_case", ""),
        "preferences": result.get("preferences", []),
        "visual_prompt": result.get("visual_prompt", ""),
    }