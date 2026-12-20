import { test, expect } from '../../fixtures/pageFixtures';
import { Helper } from '../../utils/helper';

test('Product search test @master @sanity @regression @web', async ({
    homePage,
    searchResultsPage
}) => {
    const { productName } = Helper.getProductDetails();

    await test.step('1) Search for the configured product', async () => {
        await homePage.searchForProduct(productName);
    });

    await test.step('2) Verify search results and the expected product', async () => {
        expect(await searchResultsPage.isSearchResultsPageExists()).toBeTruthy();
        expect(await searchResultsPage.isProductDisplayed(productName)).toBeTruthy();
    });

    console.log('✅ Product search completed successfully!');
});
