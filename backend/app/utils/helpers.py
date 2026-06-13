"""
Utility functions and helpers.
"""
import json
import numpy as np
from datetime import datetime


class NumpyEncoder(json.JSONEncoder):
    """Custom JSON encoder for numpy types."""
    def default(self, obj):
        if isinstance(obj, np.integer):
            return int(obj)
        elif isinstance(obj, np.floating):
            return float(obj)
        elif isinstance(obj, np.ndarray):
            return obj.tolist()
        elif isinstance(obj, datetime):
            return obj.isoformat()
        return super().default(obj)


def format_market_cap(value):
    """Format market cap value to human readable."""
    if value is None or value == 0:
        return 'N/A'
    if value >= 1e12:
        return f'₹{value/1e12:.2f}T'
    elif value >= 1e9:
        return f'₹{value/1e9:.2f}B'
    elif value >= 1e6:
        return f'₹{value/1e6:.2f}M'
    else:
        return f'₹{value:,.0f}'


def format_volume(value):
    """Format volume to human readable."""
    if value is None or value == 0:
        return 'N/A'
    if value >= 1e6:
        return f'{value/1e6:.2f}M'
    elif value >= 1e3:
        return f'{value/1e3:.2f}K'
    return str(value)
