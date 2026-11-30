package com.lucas.lpps3.feature.emulators.apps

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class GithubReleasesTest {
    private val azahar = """
        {"tag_name":"2127.1","assets":[
          {"name":"azahar-android-googleplay-2127.1.apk","size":50000000,"digest":"sha256:aaaa",
           "browser_download_url":"https://github.com/azahar-emu/azahar/releases/download/2127.1/azahar-android-googleplay-2127.1.apk"},
          {"name":"azahar-android-vanilla-2127.1.apk","size":51000000,"digest":"sha256:bbbb",
           "browser_download_url":"https://github.com/azahar-emu/azahar/releases/download/2127.1/azahar-android-vanilla-2127.1.apk"},
          {"name":"azahar-windows.zip","size":1,"browser_download_url":"https://github.com/x.zip"}]}
    """.trimIndent()

    @Test fun picksVanillaAzahar() {
        val a = GithubReleases.parseLatest(azahar, AppCatalog.byId("azahar")!!.source.let { (it as AppSource.GitHub).assetPattern })!!
        assertEquals("2127.1", a.tag)
        assertEquals("azahar-android-vanilla-2127.1.apk", a.name)
        assertEquals(51_000_000L, a.size)
        assertEquals("bbbb", a.sha256)
    }

    @Test fun picksMelonDsGithubBuild() {
        val json = """{"tag_name":"2.0.1","assets":[{"name":"app-gitHub-prod-release.apk","size":10,
            "browser_download_url":"https://github.com/rafaelvcaetano/melonDS-android/releases/download/2.0.1/app-gitHub-prod-release.apk","digest":"sha256:cccc"}]}"""
        val a = GithubReleases.parseLatest(json, (AppCatalog.byId("melonds")!!.source as AppSource.GitHub).assetPattern)!!
        assertEquals("2.0.1", a.tag)
        assertEquals("cccc", a.sha256)
    }

    @Test fun missingDigestAllowedButFlagged() {
        val json = """{"tag_name":"v2.7","assets":[{"name":"flycast-2.7.apk","size":5,"browser_download_url":"https://github.com/flyinghead/flycast/releases/download/v2.7/flycast-2.7.apk"}]}"""
        assertNull(GithubReleases.parseLatest(json, (AppCatalog.byId("flycast")!!.source as AppSource.GitHub).assetPattern)!!.sha256)
    }

    @Test fun noApkAsset_null() =
        assertNull(GithubReleases.parseLatest("""{"tag_name":"1","assets":[{"name":"x.zip","size":1,"browser_download_url":"https://github.com/x"}]}""", Regex(".*\\.apk")))

    @Test fun garbage_null() = assertNull(GithubReleases.parseLatest("<html>rate limit</html>", Regex(".*")))

    @Test fun nonOfficialUrlRejected() =
        assertNull(GithubReleases.parseLatest("""{"tag_name":"1","assets":[{"name":"a.apk","size":1,"browser_download_url":"https://evil.com/a.apk"}]}""", Regex("a\\.apk")))

    @Test fun catalogPackagesVerified() {
        assertEquals("org.azahar_emu.azahar", AppCatalog.byId("azahar")!!.packageName)
        assertEquals("me.magnum.melonds", AppCatalog.byId("melonds")!!.packageName)
        assertEquals("com.flycast.emulator", AppCatalog.byId("flycast")!!.packageName)
    }

    @Test fun versionCompare() {
        assertEquals(true, GithubReleases.isNewer(remoteTag = "2127.1", installedVersionName = "2126.0"))
        assertEquals(false, GithubReleases.isNewer(remoteTag = "v2.7", installedVersionName = "2.7"))
        assertEquals(true, GithubReleases.isNewer(remoteTag = "2.0.1", installedVersionName = "2.0.0"))
    }
}
