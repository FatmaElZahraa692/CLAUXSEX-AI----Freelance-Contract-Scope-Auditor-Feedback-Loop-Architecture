def requires_human_approval(additional_hours, additional_amount, hour_threshold, amount_threshold):
    return additional_hours > hour_threshold or additional_amount > amount_threshold
