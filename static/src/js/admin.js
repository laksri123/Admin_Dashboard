odoo.define('admin_dashboard.dashboard', function (require) {
    "use strict";

    const AbstractAction = require('web.AbstractAction');
    const core = require('web.core');
    const rpc = require('web.rpc');

    const AdminDashboard = AbstractAction.extend({
        template: 'admin_dashboard.dashboard_template',

        start() {
            this._renderTiles();
            this._renderGraphs();
            this._renderEngagementGraph();
            return this._super(...arguments);
        },

        _renderTiles() {
            rpc.query({
                model: 'bancom.dashboard',
                method: 'get_dashboard_data',
                args: [[]]
            }).then(data => {
                this.$('.total_students').text(data.total_students);
                this.$('.total_classrooms').text(data.total_classrooms);
            });
        },

        // 📌 Render all charts here
        _renderGraphs() {
            this._renderStudentRegistrationGraph();
            this._renderClassroomOccupancyGraph();
        },

        // 📌 Existing Line Graph
        _renderStudentRegistrationGraph() {
            rpc.query({
                model: 'bancom.dashboard',
                method: 'get_monthly_graph_data',
                args: []
            }).then(result => {

                const ctx = this.$('.registration_chart')[0].getContext('2d');

                new Chart(ctx, {
                    type: 'line',
                    data: {
                        labels: result.labels,
                        datasets: [{
                            label: 'New Students',
                            data: result.data,
                            borderColor: "#6f42c1",
                            borderWidth: 3,
                            fill: true,
                        }]
                    }
                });
            });
        },

        // 📌 New Bar Graph → Classroom Occupancy
        _renderClassroomOccupancyGraph() {

            rpc.query({
                model: 'bancom.dashboard',
                method: 'get_classroom_occupancy_data',
                args: []
            }).then(result => {

                const ctx2 = this.$('.classroom_chart')[0].getContext('2d');

                new Chart(ctx2, {
                    type: 'bar',
                    data: {
                        labels: result.labels,   // classroom names
                        datasets: [{
                            label: 'Classroom Capacity',
                            data: result.data,    // capacity of each classroom
                            backgroundColor: "#17a2b8",
                            borderColor: "#117a8b",
                            borderWidth: 2
                        }]
                    },
                    options: {
                        responsive: true,
                        scales: {
                            y: {
                                beginAtZero: true
                            }
                        }
                    }
                });

            });
        },

        // ... Inside your AdminDashboard extend ...

        _renderEngagementGraph() {
            rpc.query({
                model: 'bancom.dashboard',
                method: 'get_engagement_data',
                args: []
            }).then(result => {
                if (this.$('.engagement_chart').length) {
                    const ctx = this.$('.engagement_chart')[0].getContext('2d');
                    
                    new Chart(ctx, {
                        type: 'line',
                        data: {
                            labels: result.labels,
                            datasets: [
                                {
                                    label: 'Daily Active Students (Unique)',
                                    data: result.unique_attendance,
                                    borderColor: '#007bff', // Blue
                                    backgroundColor: 'rgba(0, 123, 255, 0.1)',
                                    borderWidth: 3,
                                    fill: true,
                                    tension: 0.3
                                },
                                {
                                    label: 'Total Check-in Events (Activity)',
                                    data: result.total_activity,
                                    borderColor: '#fd7e14', // Orange
                                    backgroundColor: 'rgba(253, 126, 20, 0.0)',
                                    borderWidth: 2,
                                    borderDash: [5, 5], // Dashed line
                                    fill: false,
                                    tension: 0.3
                                }
                            ]
                        },
                        options: {
                            responsive: true,
                            maintainAspectRatio: false,
                            interaction: {
                                mode: 'index',
                                intersect: false,
                            },
                            plugins: {
                                legend: { position: 'top' },
                                tooltip: {
                                    callbacks: {
                                        label: function(context) {
                                            return context.dataset.label + ': ' + context.parsed.y;
                                        }
                                    }
                                }
                            },
                            scales: {
                                y: {
                                    beginAtZero: true,
                                    title: {
                                        display: true,
                                        text: 'Count'
                                    }
                                }
                            }
                        }
                    });
                }
            });
        },
    });

    core.action_registry.add('admin_dashboard', AdminDashboard);
});
