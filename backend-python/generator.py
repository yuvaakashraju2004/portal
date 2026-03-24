import sys
import json
from ortools.sat.python import cp_model

def generate_roster(officers, days_to_roster, shift_types):
    """
    officers: list of {'id': string, 'name': string}
    days_to_roster: int (e.g., 7 for a week)
    shift_types: list of {'id': string, 'name': string, 'count_required': int} (e.g., [{'id': 'day', 'count_required': 2}, {'id': 'night', 'count_required': 1}])
    """
    num_officers = len(officers)
    num_days = days_to_roster
    num_shifts = len(shift_types)

    model = cp_model.CpModel()

    # Variables: assignments[(officer_idx, day_idx, shift_idx)] is true if officer works shift on day
    assignments = {}
    for o in range(num_officers):
        for d in range(num_days):
            for s in range(num_shifts):
                assignments[(o, d, s)] = model.NewBoolVar(f'shift_o{o}_d{d}_s{s}')

    # 1. Each shift on each day must be assigned to exactly its required count of officers
    for d in range(num_days):
        for s in range(num_shifts):
            model.Add(sum(assignments[(o, d, s)] for o in range(num_officers)) == shift_types[s]['count_required'])

    # 2. Each officer works at most offset per day (limit max 1 shift total)
    for o in range(num_officers):
        for d in range(num_days):
            model.Add(sum(assignments[(o, d, s)] for s in range(num_shifts)) <= 1)

    # 3. No back-to-back night shifts (assuming night is the last shift in shift_types)
    # Identify the 'night' index
    night_idx = next((i for i, s in enumerate(shift_types) if 'night' in s['id'].lower()), None)
    if night_idx is not None:
        for o in range(num_officers):
            for d in range(num_days - 1):
                model.Add(assignments[(o, d, night_idx)] + assignments[(o, d+1, night_idx)] <= 1)

    # 4. Fairness: Balance the total number of shifts among all officers
    # Total shifts per officer
    total_shifts_per_officer = []
    for o in range(num_officers):
        total_shifts_per_officer.append(sum(assignments[(o, d, s)] for d in range(num_days) for s in range(num_shifts)))

    # Minimize the max difference: min_shifts <= total_shifts_per_officer <= max_shifts
    avg_shifts_per_officer = (num_days * sum(s['count_required'] for s in shift_types)) // num_officers
    min_shifts_per_officer = model.NewIntVar(0, num_days, 'min_shifts')
    max_shifts_per_officer = model.NewIntVar(0, num_days, 'max_shifts')

    for o in range(num_officers):
        model.Add(total_shifts_per_officer[o] >= min_shifts_per_officer)
        model.Add(total_shifts_per_officer[o] <= max_shifts_per_officer)

    # Goal: Maximize min_shifts and Minimize max_shifts (or just minimize the gap)
    model.Minimize(max_shifts_per_officer - min_shifts_per_officer)

    # Solve
    solver = cp_model.CpSolver()
    solver.parameters.max_time_in_seconds = 30.0
    status = solver.Solve(model)

    if status == cp_model.OPTIMAL or status == cp_model.FEASIBLE:
        roster = []
        for d in range(num_days):
            day_assignments = []
            for o in range(num_officers):
                for s in range(num_shifts):
                    if solver.Value(assignments[(o, d, s)]):
                        day_assignments.append({
                            'officer_id': officers[o]['id'],
                            'officer_name': officers[o]['name'],
                            'shift_type': shift_types[s]['id'],
                            'day': d
                        })
            roster.append({'day': d, 'assignments': day_assignments})
        return roster
    else:
        return None

if __name__ == "__main__":
    try:
        # Expected input from stdin as JSON: {'officers': [...], 'days': 7, 'shift_types': [...]}
        input_data = json.loads(sys.stdin.read())
        result = generate_roster(input_data['officers'], input_data['days'], input_data['shift_types'])
        if result:
            print(json.dumps({'status': 'success', 'roster': result}))
        else:
            print(json.dumps({'status': 'error', 'message': 'No optimal solution found'}))
    except Exception as e:
        print(json.dumps({'status': 'error', 'message': str(e)}))
