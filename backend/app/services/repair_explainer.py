class RepairExplainer:
    def explain_repair(
        self,
        category: str,
        repair_type: str,
        problem_description: str,
        technician_recommendation: str,
        quoted_amount: int,
        pricing_data: dict
    ) -> dict:
        """
        Generates understandable explanations:
        1. What is the problem?
        2. What is the technician proposing?
        3. Is it necessary?
        4. What should I ask the technician? (3-5 sharp questions)
        5. Are there safe alternatives?
        """
        # Tailored knowledge based on repair type
        if "sink_waste_pipe" in repair_type:
            what_is_problem = (
                "Water is leaking from underneath the kitchen sink. This typically happens when the flexible corrugated "
                "waste pipe gets punctured by sharp food debris, or the threaded rubber washer at the sink strainer has worn out."
            )
            what_is_proposed = (
                "The plumber recommends replacing the entire waste pipe assembly and possibly the bottle trap."
            )
            necessity = (
                "A full pipe replacement is only necessary if the pipe itself has a physical crack or tear. "
                "If the leak is only near the joint where the pipe screws onto the sink base, simply replacing the "
                "rubber gasket (washer) or applying Teflon tape with a new coupling ring (₹50–₹100) will fix the issue."
            )
            questions = [
                "Can you show me the exact crack on the existing pipe, or is it leaking from the threaded gasket?",
                "Does your quoted price of ₹" + f"{quoted_amount:,}" + " include the cost of both the new pipe and your labour?",
                "Are you installing a heavy-duty ISI-certified flexible pipe or a standard PVC bottle trap?",
                "Can you provide a bill or packaging receipt for the replacement pipe?",
                "Will you guarantee that there will be no leaks under maximum tap flow before payment?"
            ]
            alternatives = [
                "If the pipe is intact and only leaking at the connection, replace the rubber washer seal (costs ₹20–₹40).",
                "If only the flexible drain hose has a pinhole leak, a PVC coupling joiner can be installed instead of replacing the entire plumbing line."
            ]

        elif "switchboard" in repair_type:
            what_is_problem = (
                "One or more switches or sockets on the electrical switchboard are loose, sparking, or failing to conduct power."
            )
            what_is_proposed = (
                "The electrician is proposing to replace the entire modular switchboard including plate, switches, and sockets."
            )
            necessity = (
                "Replacing the full board is only necessary if the internal gang box or modular baseplate is melted or damaged by a short circuit. "
                "In modular switchboards (e.g. Anchor Roma, Havells, Legrand), individual switches and sockets can be popped out and replaced individually for ₹45–₹150 each."
            )
            questions = [
                "Are the internal base plate and wiring melted, or is only one individual switch faulty?",
                "Can we replace only the damaged switches instead of the entire board?",
                "Which brand of modular switches are you providing (Anchor, Havells, Legrand)?",
                "Does the quotation include checking the earthing wire with a multimeter?",
                "Will you test all sockets under load before finalizing the bill?"
            ]
            alternatives = [
                "Replace only the damaged individual 6A/16A switch or socket module rather than changing the entire gang plate.",
                "Tighten loose terminal screws if sparking is caused by thermal expansion."
            ]

        elif "ac_gas" in repair_type:
            what_is_problem = (
                "The air conditioner is running and blowing room-temperature air without cooling the room."
            )
            what_is_proposed = (
                "The technician says the refrigerant gas is low or empty and requires a complete gas recharge."
            )
            necessity = (
                "Refrigerant runs in a closed hermetic loop and does NOT get consumed or 'used up' naturally over time. "
                "If gas is low, there IS a leak in the copper coil or flare joint. Refilling gas without finding and brazing the leak "
                "will cause the AC to stop cooling again within 2–4 weeks."
            )
            questions = [
                "Did you perform a nitrogen pressure test or soap bubble test to show me the exact copper leak?",
                "Will you braze (weld) and fix the leak before refilling the refrigerant?",
                "Are you vacuuming the system with a vacuum pump before charging the gas?",
                "Which gas are you charging (R32 or R410A) and what weight in grams as per the AC rating sticker?",
                "What warranty do you offer on the gas refill against future leakage?"
            ]
            alternatives = [
                "First ensure the indoor unit cooling coils and outdoor unit condenser fins are completely clean; choked fins often mimic low gas symptoms.",
                "Check the outdoor capacitor (₹250–₹450); a failed capacitor prevents the compressor from starting even if gas is full."
            ]

        elif "drain_pump" in repair_type or "washing_machine" in category:
            what_is_problem = (
                "The washing machine stops during the cycle, shows an error code (OE/E03), and retains dirty water inside the drum."
            )
            what_is_proposed = (
                "The technician suggests replacing the electric drain pump motor."
            )
            necessity = (
                "Drain pumps often fail to turn because foreign objects (coins, bobby pins, safety pins, lint clumps) are physically jamming the pump impeller. "
                "Unscrewing the front coin filter and removing the obstruction often restores the pump to 100% function without buying a new part."
            )
            questions = [
                "Did you check and clean the coin trap filter for foreign objects jamming the impeller?",
                "Is the motor coil actually burned, or was the impeller merely stuck?",
                "Is the replacement pump genuine OEM from the manufacturer or a universal aftermarket unit?",
                "What is the warranty period on the replacement motor?"
            ]
            alternatives = [
                "Clean the bottom lint trap and coin filter thoroughly.",
                "Check the exterior drain hose for kinks or clogging."
            ]

        else:
            # Generic smart household guidance
            what_is_problem = f"Issue identified in {category.replace('_', ' ').title()}: {problem_description}."
            what_is_proposed = f"The technician recommends: {technician_recommendation}."
            necessity = (
                "Confirm whether the technician has physically tested the component with appropriate tools, "
                "or whether an inexpensive cleaning, gasket replacement, or adjustment would solve the issue."
            )
            questions = [
                f"Can you show me the exact worn-out part before removing it?",
                f"Does the ₹{quoted_amount:,} quote include brand-new genuine parts with warranty?",
                "What are the separate charges for labour versus materials?",
                "Will you provide the original retail box and invoice for replaced parts?"
            ]
            alternatives = [
                "Ask if repairing the existing component is possible before opting for full replacement.",
                "Obtain a second opinion from an authorized brand technician if the quote exceeds typical estimates."
            ]

        return {
            "what_is_problem": what_is_problem,
            "what_is_proposed": what_is_proposed,
            "necessity_assessment": necessity,
            "questions_to_ask": questions,
            "alternatives": alternatives
        }

repair_explainer = RepairExplainer()
