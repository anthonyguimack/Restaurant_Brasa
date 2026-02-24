import requests
import sys
from datetime import datetime
import json

class PolloDoradoAPITester:
    def __init__(self, base_url="https://brasa-menu.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}" if not endpoint.startswith('/') else f"{self.base_url}{endpoint}"
        req_headers = {'Content-Type': 'application/json'}
        
        if headers:
            req_headers.update(headers)
        if self.token:
            req_headers['Authorization'] = f'Bearer {self.token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=req_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=req_headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=req_headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=req_headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return True, response.json() if response.text else {}
                except:
                    return True, {}
            else:
                self.failed_tests.append({
                    "test": name,
                    "expected": expected_status,
                    "got": response.status_code,
                    "response": response.text[:200] if response.text else "No response"
                })
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                if response.text:
                    print(f"   Response: {response.text[:200]}")
                return False, {}

        except Exception as e:
            self.failed_tests.append({
                "test": name,
                "error": str(e)
            })
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_hero_api(self):
        """Test hero endpoints"""
        print("\n=== TESTING HERO API ===")
        success, response = self.run_test("GET /api/hero", "GET", "hero", 200)
        if success and response:
            print(f"   Hero data: title='{response.get('title', 'N/A')}'")
        return success

    def test_menu_api(self):
        """Test menu endpoints"""
        print("\n=== TESTING MENU API ===")
        success, response = self.run_test("GET /api/menu", "GET", "menu", 200)
        if success and response:
            print(f"   Menu items count: {len(response)}")
            categories = set(item.get('category') for item in response)
            print(f"   Categories found: {categories}")
        return success and len(response) >= 10  # Should have at least 10+ items

    def test_auth_login(self):
        """Test admin login"""
        print("\n=== TESTING AUTHENTICATION ===")
        success, response = self.run_test(
            "POST /api/auth/login",
            "POST",
            "auth/login",
            200,
            data={"email": "admin@pollodorado.com", "password": "admin123"}
        )
        
        if success and 'token' in response:
            self.token = response['token']
            print(f"   Token received: {self.token[:20]}...")
            print(f"   Admin name: {response.get('admin', {}).get('name', 'N/A')}")
        return success

    def test_auth_me(self):
        """Test getting current admin info"""
        if not self.token:
            print("❌ No token available for /auth/me test")
            return False
        
        success, response = self.run_test("GET /api/auth/me", "GET", "auth/me", 200)
        if success and response:
            print(f"   Admin email: {response.get('email', 'N/A')}")
        return success

    def test_protected_routes_without_token(self):
        """Test that protected routes return 401 without token"""
        print("\n=== TESTING PROTECTED ROUTES (No Token) ===")
        # Temporarily clear token
        temp_token = self.token
        self.token = None
        
        success1, _ = self.run_test("PUT /api/hero (no token)", "PUT", "hero", 401, 
                                   data={"title": "Test"})
        success2, _ = self.run_test("POST /api/menu (no token)", "POST", "menu", 401, 
                                   data={"name": "Test", "price": 10, "category": "test", "description": "Test"})
        
        # Restore token
        self.token = temp_token
        return success1 and success2

    def test_hero_update(self):
        """Test updating hero data"""
        if not self.token:
            print("❌ No token available for hero update test")
            return False
            
        print("\n=== TESTING HERO UPDATE ===")
        success, response = self.run_test(
            "PUT /api/hero",
            "PUT",
            "hero",
            200,
            data={"title": "Test Hero Update"}
        )
        return success

    def test_menu_crud(self):
        """Test menu CRUD operations"""
        if not self.token:
            print("❌ No token available for menu CRUD tests")
            return False
            
        print("\n=== TESTING MENU CRUD ===")
        
        # Create new menu item
        create_success, create_response = self.run_test(
            "POST /api/menu (create)",
            "POST",
            "menu",
            200,
            data={
                "name": "Test Pollo Special",
                "description": "Test description for API testing",
                "price": 25.99,
                "category": "pollos",
                "is_active": True
            }
        )
        
        if not create_success:
            return False
            
        item_id = create_response.get('id')
        if not item_id:
            print("❌ No item ID in create response")
            return False
            
        print(f"   Created item with ID: {item_id}")
        
        # Update the menu item
        update_success, _ = self.run_test(
            f"PUT /api/menu/{item_id} (update)",
            "PUT",
            f"menu/{item_id}",
            200,
            data={"price": 30.99, "name": "Updated Test Pollo Special"}
        )
        
        # Delete the menu item
        delete_success, _ = self.run_test(
            f"DELETE /api/menu/{item_id} (delete)",
            "DELETE",
            f"menu/{item_id}",
            200
        )
        
        return create_success and update_success and delete_success

def main():
    print("🍗 El Pollo Dorado API Testing Suite")
    print("=====================================")
    
    tester = PolloDoradoAPITester()
    
    # Run all tests
    hero_ok = tester.test_hero_api()
    menu_ok = tester.test_menu_api()
    login_ok = tester.test_auth_login()
    me_ok = tester.test_auth_me()
    protected_ok = tester.test_protected_routes_without_token()
    hero_update_ok = tester.test_hero_update()
    menu_crud_ok = tester.test_menu_crud()
    
    # Print results
    print(f"\n📊 TEST RESULTS")
    print("=" * 50)
    print(f"Tests run: {tester.tests_run}")
    print(f"Tests passed: {tester.tests_passed}")
    print(f"Success rate: {(tester.tests_passed/tester.tests_run*100):.1f}%")
    
    if tester.failed_tests:
        print(f"\n❌ FAILED TESTS ({len(tester.failed_tests)}):")
        for i, failure in enumerate(tester.failed_tests, 1):
            print(f"{i}. {failure.get('test', 'Unknown')}")
            if 'error' in failure:
                print(f"   Error: {failure['error']}")
            else:
                print(f"   Expected: {failure.get('expected')}, Got: {failure.get('got')}")
                if 'response' in failure:
                    print(f"   Response: {failure['response']}")
    
    # Individual test results
    print(f"\n🔍 DETAILED RESULTS:")
    print(f"Hero API: {'✅' if hero_ok else '❌'}")
    print(f"Menu API: {'✅' if menu_ok else '❌'}")
    print(f"Auth Login: {'✅' if login_ok else '❌'}")
    print(f"Auth Me: {'✅' if me_ok else '❌'}")
    print(f"Protected Routes: {'✅' if protected_ok else '❌'}")
    print(f"Hero Update: {'✅' if hero_update_ok else '❌'}")
    print(f"Menu CRUD: {'✅' if menu_crud_ok else '❌'}")
    
    return 0 if tester.tests_passed == tester.tests_run else 1

if __name__ == "__main__":
    sys.exit(main())