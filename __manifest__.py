{
    'name': 'Bancom Admin Dashboard',
    'version': '1.0',
    'summary': 'Admin dashboard showing students and classrooms',
    'depends': ['base', 'web','hr','hr_attendance','openeducat_core','openeducat_classroom','website_slides'],
    'data': [
        'security/ir.model.access.csv',
        "views/admin_menu.xml",
    ],
    'assets': {
        'web.assets_backend': [
            'admin_dashboard/static/lib/chart.js/chart.js',
            'admin_dashboard/static/src/js/admin.js',
            'admin_dashboard/static/src/xml/dashboard.xml'
        ],
    },
    'installable': True,
    'application': True,
}
