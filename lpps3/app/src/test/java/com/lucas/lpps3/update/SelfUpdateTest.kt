package com.lucas.lpps3.update

import com.lucas.lpps3.feature.emulators.apps.GithubReleases
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class SelfUpdateTest {
    @Test fun repoIsUsersRepo() = assertEquals("lucascardoso54481lu-max/Lucas-Claude-Pro", SelfUpdate.REPO)

    @Test fun assetPatternTakesReleaseApkOnly() {
        assertTrue(SelfUpdate.ASSET.matches("LPPS3-0.8.2.apk"))
        assertFalse(SelfUpdate.ASSET.matches("LPPS3-0.8.2-debug.apk"))
        assertFalse(SelfUpdate.ASSET.matches("outro.apk"))
    }

    @Test fun picksAssetFromRelease() {
        val json = """{"tag_name":"v0.8.2","assets":[
            {"name":"LPPS3-0.8.2-debug.apk","size":1,"browser_download_url":"https://github.com/lucascardoso54481lu-max/Lucas-Claude-Pro/releases/download/v0.8.2/LPPS3-0.8.2-debug.apk"},
            {"name":"LPPS3-0.8.2.apk","size":9,"digest":"sha256:dd","browser_download_url":"https://github.com/lucascardoso54481lu-max/Lucas-Claude-Pro/releases/download/v0.8.2/LPPS3-0.8.2.apk"}]}"""
        val a = GithubReleases.parseLatest(json, SelfUpdate.ASSET)!!
        assertEquals("LPPS3-0.8.2.apk", a.name)
        assertEquals("dd", a.sha256)
    }

    @Test fun newerOnlyWhenTagIsHigher() {
        assertTrue(SelfUpdate.isNewer("v0.8.2", "0.8.1"))
        assertFalse(SelfUpdate.isNewer("v0.8.2", "0.8.2"))
        assertFalse(SelfUpdate.isNewer("v0.8.1", "0.8.2"))
    }
}
