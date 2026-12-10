import unittest
from unittest.mock import Mock, patch

from fastapi import HTTPException
from sqlalchemy.exc import OperationalError

from app.database import Base, get_db
from app.main import app, authentication_pending, health, ready


class AppSafetyTests(unittest.TestCase):
    def test_health_is_process_only_without_database(self):
        with patch("app.database.SessionLocal", side_effect=AssertionError("database must not be opened")):
            self.assertEqual(health(), {"status": "ok", "database": "not_checked"})

    def test_ready_uses_read_only_probe(self):
        fake_db = Mock()
        self.assertEqual(ready(fake_db), {"status": "ready", "database": "reachable"})
        fake_db.execute.assert_called_once()
        fake_db.rollback.assert_called_once()

    def test_ready_returns_503_when_database_probe_fails(self):
        fake_db = Mock()
        fake_db.execute.side_effect = OperationalError("SELECT 1", {}, Exception("offline"))
        with self.assertRaises(HTTPException) as raised:
            ready(fake_db)
        self.assertEqual(raised.exception.status_code, 503)
        self.assertEqual(
            raised.exception.detail,
            "Database is unavailable; application readiness check failed.",
        )
        fake_db.rollback.assert_called_once()

    def test_startup_never_creates_tables_or_seeds_curriculum(self):
        with patch.object(Base.metadata, "create_all") as create_all:
            with patch("app.main.rows") as rows:
                self.assertEqual(app.router.on_startup, [])
        create_all.assert_not_called()
        rows.assert_not_called()

    def test_unauthenticated_routes_fail_closed(self):
        with self.assertRaises(HTTPException) as raised:
            authentication_pending()
        self.assertEqual(raised.exception.status_code, 503)
        self.assertIn("Authentication and authorization are not configured", raised.exception.detail)
        protected = [route for route in app.routes if getattr(route, "path", "") == "/api/dashboard"]
        self.assertEqual(len(protected), 1)
        self.assertTrue(protected[0].dependant.dependencies)

    def test_request_session_rolls_back_and_closes_on_error(self):
        fake_db = Mock()
        fake_db.in_transaction.return_value = False
        with patch("app.database.SessionLocal", return_value=fake_db):
            dependency = get_db()
            next(dependency)
            with self.assertRaises(RuntimeError):
                dependency.throw(RuntimeError("request failed"))
        fake_db.rollback.assert_called_once()
        fake_db.close.assert_called_once()

    def test_request_session_rolls_back_open_transaction_and_closes(self):
        fake_db = Mock()
        fake_db.in_transaction.return_value = True
        with patch("app.database.SessionLocal", return_value=fake_db):
            dependency = get_db()
            next(dependency)
            with self.assertRaises(StopIteration):
                next(dependency)
        fake_db.rollback.assert_called_once()
        fake_db.close.assert_called_once()


if __name__ == "__main__":
    unittest.main()