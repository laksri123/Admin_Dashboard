from odoo import models, api
from datetime import datetime, timedelta, time

class BancomDashboard(models.AbstractModel):
    _name = 'bancom.dashboard'
    _description = 'Bancom Dashboard'

    @api.model
    def get_dashboard_data(self, *args, **kwargs):
        total_students = self.env['op.student'].sudo().search_count([])
        total_classrooms = self.env['op.classroom'].sudo().search_count([])

        return {
            'total_students': total_students,
            'total_classrooms': total_classrooms,
        }

    @api.model
    def get_monthly_graph_data(self, *args, **kwargs):
        # ... (Same as before) ...
        date_begin = datetime.now() - timedelta(days=365)
        domain = [('is_student', '=', True), ('create_date', '>=', date_begin)]
        results = self.env['res.partner'].sudo().read_group(
            domain, ['create_date'], ['create_date:month']
        )
        return {
            'labels': [r['create_date:month'] for r in results],
            'data': [r['create_date_count'] for r in results]
        }

    # -------- Classroom Capacity (Bar Graph) --------
    @api.model
    def get_classroom_occupancy_data(self, *args, **kwargs):
        # 1. Search for all classrooms
        classrooms = self.env['op.classroom'].sudo().search([])
        
        labels = []
        data = []

        for room in classrooms:
            labels.append(room.name)      # X-Axis: Room Name
            data.append(room.capacity)    # Y-Axis: Capacity

        return {
            'labels': labels,
            'data': data
        }
    

    @api.model
    def get_engagement_data(self, *args, **kwargs):
        days = []
        unique_attendance_data = [] # One count per student per day
        total_activity_data = []    # Total check-ins (multiple per student)
        
        today = datetime.now().date()
        
        # Loop through the last 7 days
        for i in range(6, -1, -1):
            current_day = today - timedelta(days=i)
            day_start = datetime.combine(current_day, time.min)
            day_end = datetime.combine(current_day, time.max)
            
            days.append(current_day.strftime('%a')) # Label: Mon, Tue...
            print("inside engamemt data================>")

            # --- Metric 1: Unique Daily Attendance ---
            # We use read_group to group by student_id, effectively deduplicating them
            # REPLACE 'op.attendance' with your actual Check-in/out model name
            unique_groups = self.env['hr.attendance'].sudo().read_group(
                [('check_in', '>=', day_start), ('check_in', '<=', day_end)], 
                ['employee_id'], 
                ['employee_id']
            )
            print("unique ttdendance is======>", len(unique_groups))
            # The length of the groups list = number of unique students who checked in
            unique_attendance_data.append(len(unique_groups))

            # --- Metric 2: Total Activity (Raw Check-ins) ---
            # This counts every single check-in, even if a student did it 5 times
            total_count = self.env['hr.attendance'].sudo().search_count([
                ('check_in', '>=', day_start), 
                ('check_in', '<=', day_end)
            ])
            total_activity_data.append(total_count)

        return {
            'labels': days,
            'unique_attendance': unique_attendance_data,
            'total_activity': total_activity_data
        }