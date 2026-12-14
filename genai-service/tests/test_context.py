from app.services.context_service import DataContextService

def test_context_service_without_artifacts_is_safe(tmp_path):
    service = DataContextService(str(tmp_path))
    context = service.build_context({"brand":"Lenovo","model":"T14"})
    assert service.has_data is False
    assert context["product_matches"] == []
