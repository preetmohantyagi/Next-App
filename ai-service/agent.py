from graph import agent


def run_agent(
    user_message: str,
    conversation_history: list = None,
    requirements: dict = None,
    products: list = None,
) -> dict:
    requirements = requirements or {}
    initial_state = {
        "user_message": user_message,
        "conversation_history": conversation_history or [],
        "products": products or [],
        "reply": "",
        "intent": "",
        "requires_clarification": False,
        "trace": [],
        "visual_prompt": "",
        "category": requirements.get("category", ""),
        "budget": requirements.get("budget", 0),
        "brand": requirements.get("brand", ""),
        "use_case": requirements.get("use_case", ""),
        "preferences": requirements.get("preferences", []),
    }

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