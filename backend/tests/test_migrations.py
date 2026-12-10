from flask_migrate import downgrade, upgrade
from sqlalchemy import inspect

from app import create_app
from app.extensions import db


def test_migrations_upgrade_and_downgrade(tmp_path):
    uri = f"sqlite:///{tmp_path / 'migrate.db'}"
    app = create_app("testing", {"SQLALCHEMY_DATABASE_URI": uri})
    with app.app_context():
        upgrade()
        assert {"users", "tasks"} <= set(inspect(db.engine).get_table_names())
        downgrade(revision="base")
        assert "tasks" not in inspect(db.engine).get_table_names()
        db.engine.dispose()
